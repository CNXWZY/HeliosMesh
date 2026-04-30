import test from "node:test";
import assert from "node:assert/strict";
import { buildSubscription } from "../../src/subscription/build.js";

test("subscription builds all enabled protocol lines", () => {
  const out = buildSubscription({
    selected: {
      reason: "PRIMARY_POLICY",
      candidate: { host: "edge1.example.net", port: 443, asn: "AS123", provider: "mix-a" },
    },
    uuid: "11111111-1111-1111-1111-111111111111",
    host: "demo.example.com",
    protocols: { vless: true, trojan: true, xhttp: true },
  });

  assert.ok(out.includes("vless://"));
  assert.ok(out.includes("trojan://"));
  assert.ok(out.includes("xhttp://"));
});

test("subscription handles empty candidate", () => {
  const out = buildSubscription({
    selected: { candidate: null },
    uuid: "11111111-1111-1111-1111-111111111111",
    host: "demo.example.com",
    protocols: { vless: true, trojan: true, xhttp: true },
  });

  assert.ok(out.includes("empty subscription"));
});
