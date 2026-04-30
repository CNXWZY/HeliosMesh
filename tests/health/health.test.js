import test from "node:test";
import assert from "node:assert/strict";
import { scoreCandidate, scoreCandidates } from "../../src/health/scoring.js";

test("health scoring classifies healthy/degraded/quarantined", () => {
  const now = 1735689600000;
  const healthy = scoreCandidate({ successRate: 0.99, latencyMs: 40, observedAt: now }, now, 10000);
  const degraded = scoreCandidate({ successRate: 0.8, latencyMs: 120, observedAt: now }, now, 10000);
  const quarantined = scoreCandidate({ successRate: 0.2, latencyMs: 1000, observedAt: now }, now, 10000);

  assert.equal(healthy.state, "healthy");
  assert.equal(degraded.state, "degraded");
  assert.equal(quarantined.state, "quarantined");
});

test("health scoring marks stale", () => {
  const now = 1735689600000;
  const stale = scoreCandidate({ successRate: 0.99, latencyMs: 40, observedAt: now - 20000 }, now, 10000);
  assert.equal(stale.state, "stale");
});

test("scoreCandidates returns decorated list", () => {
  const now = 1735689600000;
  const out = scoreCandidates([{ successRate: 0.95, latencyMs: 60, observedAt: now }], now, 10000);
  assert.equal(out.length, 1);
  assert.equal(typeof out[0].score, "number");
});
