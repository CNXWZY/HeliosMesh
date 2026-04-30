import test from "node:test";
import assert from "node:assert/strict";
import { buildSelectionLog, buildAlert } from "../../src/observability/telemetry.js";

test("selection log contains required fields", () => {
  const log = buildSelectionLog({
    policyVersion: "v1.0.0",
    reasonCode: "PRIMARY_POLICY",
    candidate: { host: "a", port: 443, asn: "AS1", provider: "p", trustTier: "high", score: 900 },
    stats: { maxShare: 0.3 },
  });

  assert.equal(log.event, "selection_decision");
  assert.equal(log.policyVersion, "v1.0.0");
  assert.equal(log.reasonCode, "PRIMARY_POLICY");
});

test("alert object structure", () => {
  const alert = buildAlert("asn_concentration", "warning", { maxShare: 0.9 });
  assert.equal(alert.event, "asn_concentration");
  assert.equal(alert.severity, "warning");
});
