import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";

function makeRequest(path, method = "GET", body, raw = false) {
  if (raw) {
    return new Request(`https://example.com${path}`, {
      method,
      headers: { "content-type": "application/json" },
      body,
    });
  }
  return new Request(`https://example.com${path}`, {
    method,
    headers: { "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
}

const env = {
  ENABLE_VLESS: "yes",
  ENABLE_TROJAN: "yes",
  ENABLE_XHTTP: "yes",
  DIVERSITY_ASN_CAP: "0.45",
  MAX_FALLBACK_DEPTH: "2",
  HEALTH_STALENESS_MS: "100000",
  POLICY_VERSION: "v1.0.0",
};

async function resetState() {
  await worker.fetch(
    makeRequest("/api/config", "POST", {
      ENABLE_VLESS: "yes",
      ENABLE_TROJAN: "yes",
      ENABLE_XHTTP: "yes",
      DIVERSITY_ASN_CAP: 0.45,
      MAX_FALLBACK_DEPTH: 2,
      HEALTH_STALENESS_MS: 100000,
      POLICY_VERSION: "v1.0.0",
    }),
    env
  );
  await worker.fetch(makeRequest("/api/preferred-ips", "DELETE", { all: true }), env);
}

test("health endpoint works", async () => {
  await resetState();
  const res = await worker.fetch(makeRequest("/health"), env);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
});

test("unknown route returns 404 contract", async () => {
  const res = await worker.fetch(makeRequest("/unknown"), env);
  assert.equal(res.status, 404);
  const data = await res.json();
  assert.equal(data.error.code, "NOT_FOUND");
});

test("wrong method returns 405 contract", async () => {
  const res = await worker.fetch(makeRequest("/api/config", "PUT", {}), env);
  assert.equal(res.status, 405);
  const data = await res.json();
  assert.equal(data.error.code, "METHOD_NOT_ALLOWED");
});

test("invalid json returns 400 contract", async () => {
  const res = await worker.fetch(makeRequest("/api/config", "POST", "{ bad json", true), env);
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error.code, "INVALID_JSON");
});

test("panel route returns html", async () => {
  await resetState();
  const res = await worker.fetch(makeRequest("/panel"), env);
  assert.equal(res.status, 200);
  const text = await res.text();
  assert.ok(text.includes("HeliosMesh Management Panel"));
});

test("config API get/post and validation", async () => {
  await resetState();
  const getRes = await worker.fetch(makeRequest("/api/config"), env);
  const getData = await getRes.json();
  assert.equal(getData.ok, true);

  const badRes = await worker.fetch(makeRequest("/api/config", "POST", { DIVERSITY_ASN_CAP: 9 }), env);
  assert.equal(badRes.status, 400);

  const postRes = await worker.fetch(
    makeRequest("/api/config", "POST", {
      ENABLE_VLESS: "yes",
      ENABLE_TROJAN: "no",
      ENABLE_XHTTP: "yes",
      DIVERSITY_ASN_CAP: 0.5,
      MAX_FALLBACK_DEPTH: 3,
      HEALTH_STALENESS_MS: 60000,
      POLICY_VERSION: "v1.1.0",
    }),
    env
  );
  assert.equal(postRes.status, 200);
  const postData = await postRes.json();
  assert.equal(postData.ok, true);
  assert.equal(postData.config.POLICY_VERSION, "v1.1.0");
});

test("preferred IP API CRUD", async () => {
  await resetState();
  const addRes = await worker.fetch(
    makeRequest("/api/preferred-ips", "POST", [
      { host: "edge1.example.net", port: 443, asn: "AS123", provider: "mix-a", latencyMs: 40, successRate: 0.99 },
      { host: "edge2.example.net", port: 443, asn: "AS456", provider: "mix-b", latencyMs: 60, successRate: 0.95 }
    ]),
    env
  );
  assert.equal(addRes.status, 200);
  const addData = await addRes.json();
  assert.equal(addData.count, 2);

  const getRes = await worker.fetch(makeRequest("/api/preferred-ips"), env);
  const getData = await getRes.json();
  assert.equal(getData.count, 2);

  const replaceRes = await worker.fetch(
    makeRequest("/api/preferred-ips", "PUT", [
      { host: "edge3.example.net", port: 443, asn: "AS789", provider: "mix-c", latencyMs: 50, successRate: 0.97 }
    ]),
    env
  );
  const replaceData = await replaceRes.json();
  assert.equal(replaceData.count, 1);
});

test("policy select endpoint merges preferred list", async () => {
  await resetState();
  await worker.fetch(
    makeRequest("/api/preferred-ips", "POST", [
      { host: "edge-preferred.example.net", port: 443, asn: "AS999", provider: "pref", latencyMs: 30, successRate: 0.99, observedAt: Date.now() }
    ]),
    env
  );

  const res = await worker.fetch(
    makeRequest("/api/policy/select", "POST", {
      candidates: [
        { host: "edge1.example.net", port: 443, asn: "AS123", provider: "mix-a", latencyMs: 80, successRate: 0.8, observedAt: Date.now() }
      ]
    }),
    env
  );

  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.candidate.host, "edge-preferred.example.net");
});

test("fallback plan endpoint bounded depth", async () => {
  await resetState();
  await worker.fetch(makeRequest("/api/config", "POST", { MAX_FALLBACK_DEPTH: 3 }), env);
  const res = await worker.fetch(makeRequest("/api/fallback/plan", "POST", { lanes: ["a", "b", "c"] }), env);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.attempts.length, 3);
});

test("subscription endpoint emits payload and headers", async () => {
  await resetState();
  await worker.fetch(makeRequest("/api/config", "POST", { POLICY_VERSION: "v1.1.0" }), env);
  const res = await worker.fetch(
    makeRequest("/sub", "POST", {
      uuid: "11111111-1111-1111-1111-111111111111",
      host: "demo.example.com",
      candidates: [
        { host: "edge1.example.net", port: 443, asn: "AS123", provider: "mix-a", latencyMs: 40, successRate: 0.99, observedAt: Date.now() }
      ]
    }),
    env
  );

  assert.equal(res.status, 200);
  const text = await res.text();
  assert.ok(text.includes("vless://"));
  assert.ok(text.includes("trojan://"));
  assert.ok(text.includes("xhttp://"));
  assert.equal(res.headers.get("x-policy-version"), "v1.1.0");
});

test("subscription stale candidates return empty payload with stale reason", async () => {
  await resetState();
  const res = await worker.fetch(
    makeRequest("/sub", "POST", {
      uuid: "11111111-1111-1111-1111-111111111111",
      host: "demo.example.com",
      candidates: [
        { host: "edge1.example.net", port: 443, asn: "AS123", provider: "mix-a", latencyMs: 40, successRate: 0.99, observedAt: 1 }
      ]
    }),
    { ...env, HEALTH_STALENESS_MS: "1000" }
  );

  assert.equal(res.status, 200);
  const text = await res.text();
  assert.ok(text.includes("empty subscription"));
  assert.equal(res.headers.get("x-selection-reason"), "STALE_DATA");
});
