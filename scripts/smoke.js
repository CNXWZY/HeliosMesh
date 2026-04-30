if (!process.env.WORKER_URL) {
  console.error("WORKER_URL is required");
  process.exit(1);
}

const base = process.env.WORKER_URL.replace(/\/$/, "");
if (base.includes("example.com")) {
  console.error("WORKER_URL points to example.com placeholder. Set your real deployed worker URL.");
  process.exit(2);
}

async function check(name, fn) {
  try {
    await fn();
    console.log(`✅ ${name}`);
  } catch (err) {
    console.error(`❌ ${name}:`, err.message);
    process.exitCode = 1;
  }
}

async function expectStatus(path, status, init) {
  const res = await fetch(`${base}${path}`, init);
  if (res.status !== status) {
    const text = await res.text();
    throw new Error(`Expected ${status}, got ${res.status}, body=${text}`);
  }
  return res;
}

const sampleCandidate = {
  host: "edge-smoke.example.net",
  port: 443,
  asn: "AS777",
  provider: "smoke",
  latencyMs: 50,
  successRate: 0.95,
  observedAt: Date.now(),
};

await check("health", async () => {
  await expectStatus("/health", 200);
});

await check("panel", async () => {
  await expectStatus("/panel", 200);
});

await check("config get", async () => {
  await expectStatus("/api/config", 200);
});

await check("config post", async () => {
  await expectStatus("/api/config", 200, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ POLICY_VERSION: "v1.1.0-smoke" }),
  });
});

await check("preferred clear", async () => {
  await expectStatus("/api/preferred-ips", 200, {
    method: "DELETE",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ all: true }),
  });
});

await check("preferred add", async () => {
  await expectStatus("/api/preferred-ips", 200, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify([sampleCandidate]),
  });
});

await check("policy select", async () => {
  await expectStatus("/api/policy/select", 200, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ candidates: [] }),
  });
});

await check("subscription", async () => {
  const res = await expectStatus("/sub", 200, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      uuid: "11111111-1111-1111-1111-111111111111",
      host: "demo.example.com",
      candidates: [sampleCandidate],
    }),
  });
  if (!res.headers.get("x-selection-reason")) {
    throw new Error("Missing x-selection-reason header");
  }
});

if (process.exitCode) process.exit(process.exitCode);
console.log("Smoke checks passed");
