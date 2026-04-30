import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chooseCandidate } from "../src/policy/select.js";

function fixture(name) {
  return JSON.parse(readFileSync(new URL(`./policy-fixtures/${name}`, import.meta.url)));
}

test("policy deterministic on healthy fixture", () => {
  const now = 1735689600000;
  const data = fixture("healthy.json");
  const a = chooseCandidate(data.candidates, { asnCap: 0.6, nowMs: now, stalenessMs: 10000 });
  const b = chooseCandidate(data.candidates, { asnCap: 0.6, nowMs: now, stalenessMs: 10000 });
  assert.equal(a.reason, "PRIMARY_POLICY");
  assert.equal(a.candidate.host, b.candidate.host);
});

test("policy degraded when ASN concentration exceeded", () => {
  const now = 1735689600000;
  const data = fixture("degraded-asn.json");
  const out = chooseCandidate(data.candidates, { asnCap: 0.45, nowMs: now, stalenessMs: 10000 });
  assert.equal(out.reason, "DEGRADED_ASN_CONCENTRATION");
});

test("policy stale data rejection", () => {
  const now = 1735689600000;
  const data = fixture("stale.json");
  const out = chooseCandidate(data.candidates, { asnCap: 0.45, nowMs: now, stalenessMs: 10000 });
  assert.equal(out.ok, false);
  assert.equal(out.reason, "STALE_DATA");
});
