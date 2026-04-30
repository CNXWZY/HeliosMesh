import test from "node:test";
import assert from "node:assert/strict";
import { chooseCandidate } from "../../src/policy/select.js";

function maxAsnShare(candidates) {
  const counts = new Map();
  for (const c of candidates) counts.set(c.asn, (counts.get(c.asn) ?? 0) + 1);
  return Math.max(...counts.values()) / candidates.length;
}

test("healthy corpus respects cap", () => {
  const now = 1735689600000;
  const candidates = [
    { host: "a", port: 443, asn: "AS1", latencyMs: 40, successRate: 0.99, observedAt: now },
    { host: "b", port: 443, asn: "AS2", latencyMs: 60, successRate: 0.95, observedAt: now },
    { host: "c", port: 443, asn: "AS3", latencyMs: 80, successRate: 0.9, observedAt: now },
    { host: "d", port: 443, asn: "AS1", latencyMs: 90, successRate: 0.88, observedAt: now },
  ];
  const cap = 0.6;
  const out = chooseCandidate(candidates, { asnCap: cap, nowMs: now, stalenessMs: 10000 });
  assert.equal(out.reason, "PRIMARY_POLICY");
  assert.ok(maxAsnShare(candidates) <= cap);
});

test("concentrated corpus triggers degraded reason", () => {
  const now = 1735689600000;
  const candidates = [
    { host: "a", port: 443, asn: "AS1", latencyMs: 40, successRate: 0.99, observedAt: now },
    { host: "b", port: 443, asn: "AS1", latencyMs: 60, successRate: 0.95, observedAt: now },
    { host: "c", port: 443, asn: "AS1", latencyMs: 80, successRate: 0.9, observedAt: now },
  ];
  const out = chooseCandidate(candidates, { asnCap: 0.45, nowMs: now, stalenessMs: 10000 });
  assert.equal(out.reason, "DEGRADED_ASN_CONCENTRATION");
});
