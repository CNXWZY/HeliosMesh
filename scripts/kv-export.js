import { writeFileSync } from "node:fs";

if (!process.env.WORKER_URL) {
  console.error("WORKER_URL is required, e.g. https://your-worker.workers.dev");
  process.exit(1);
}

const base = process.env.WORKER_URL.replace(/\/$/, "");

async function run() {
  const [cfgRes, ipsRes] = await Promise.all([
    fetch(`${base}/api/config`),
    fetch(`${base}/api/preferred-ips`),
  ]);

  if (!cfgRes.ok || !ipsRes.ok) {
    console.error("Failed to export from worker", { cfgStatus: cfgRes.status, ipsStatus: ipsRes.status });
    process.exit(1);
  }

  const cfg = await cfgRes.json();
  const ips = await ipsRes.json();

  const snapshot = {
    exportedAt: new Date().toISOString(),
    config: cfg.config ?? {},
    preferredIps: ips.items ?? [],
  };

  const file = process.env.OUT ?? "kv-snapshot.json";
  writeFileSync(file, JSON.stringify(snapshot, null, 2));
  console.log(`Exported snapshot to ${file}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
