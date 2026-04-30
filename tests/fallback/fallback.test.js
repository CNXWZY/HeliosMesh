import test from "node:test";
import assert from "node:assert/strict";
import { boundedFallback } from "../../src/runtime/fallback.js";

test("bounded fallback plans limited attempts", () => {
  const out = boundedFallback(["laneA", "laneB", "laneC"], 1);
  assert.equal(out.ok, true);
  assert.equal(out.attempts.length, 2);
  assert.equal(out.attempts[1].lane, "laneB");
});

test("bounded fallback chain exhausted", () => {
  const out = boundedFallback([], 2);
  assert.equal(out.ok, false);
  assert.equal(out.reason, "CHAIN_EXHAUSTED");
});
