# Backup & Restore (KV)

## Export
```bash
WORKER_URL="https://your-worker.workers.dev" OUT="kv-snapshot.json" npm run kv:export
```

## Import / Restore
```bash
WORKER_URL="https://your-worker.workers.dev" IN="kv-snapshot.json" npm run kv:import
```

## Notes
- Export reads `/api/config` and `/api/preferred-ips`.
- Import writes config, clears preferred IPs, then replaces list.
- Run smoke validation after restore.
