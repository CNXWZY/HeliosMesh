import test from "node:test";
import assert from "node:assert/strict";
import { validateCandidates } from "../../src/registry/validate.js";

test("registry validates and enriches candidates", () => {
  const out = validateCandidates(
    [
      { host: "a.example.net", port: 443, asn: "AS1", successRate: 0.9, latencyMs: 20 },
      { host: "a.example.net", port: 443, asn: "AS1", successRate: 0.9, latencyMs: 20 },
      { host: "", port: 443, asn: "AS2" }
    ],
    { sourceId: "feed-1", trustTier: "high", provider: "feed" }
  );

  assert.equal(out.accepted.length, 1);
  assert.equal(out.rejected.length, 2);
  assert.equal(out.accepted[0].sourceId, "feed-1");
  assert.equal(out.accepted[0].trustTier, "high");
});

test("registry detects asn anomaly", () => {
  const out = validateCandidates(
    [
      { host: "a.example.net", port: 443, asn: "AS1" },
      { host: "b.example.net", port: 443, asn: "AS1" },
      { host: "c.example.net", port: 443, asn: "AS1" }
    ],
    { sourceId: "feed-2", trustTier: "medium", provider: "feed" }
  );

  assert.equal(out.anomaly.anomalous, true);
});
