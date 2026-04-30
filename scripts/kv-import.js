import { readFileSync } from "node:fs";

if (!process.env.WORKER_URL) {
  console.error("WORKER_URL is required, e.g. https://your-worker.workers.dev");
  process.exit(1);
}

const input = process.env.IN ?? "kv-snapshot.json";
const base = process.env.WORKER_URL.replace(/\/$/, "");

async function postJson(path, payload, method = "POST") {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Failed ${method} ${path}: ${res.status} ${text}`);
  }
  return text;
}

async function run() {
  const snapshot = JSON.parse(readFileSync(input, "utf8"));
  await postJson("/api/config", snapshot.config ?? {}, "POST");
  await postJson("/api/preferred-ips", { all: true }, "DELETE");
  await postJson("/api/preferred-ips", snapshot.preferredIps ?? [], "PUT");
  console.log(`Imported snapshot from ${input}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
