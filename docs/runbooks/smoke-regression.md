# Smoke Regression Workflow

## Purpose
Run fast post-deploy regression to verify critical control-plane and subscription paths are healthy.

## Command
```bash
WORKER_URL="https://your-worker.workers.dev" npm run smoke
```

## What it validates
1. `/health`
2. `/panel`
3. `/api/config` (GET/POST)
4. `/api/preferred-ips` (DELETE/POST)
5. `/api/policy/select`
6. `/sub` + required response headers (`x-selection-reason`)

## CI/Release Usage
- Run smoke immediately after deploy.
- If smoke fails, block release sign-off.
- Run `kv:import` rollback with latest snapshot if issue persists.

## Failure triage
- 404/405: likely wrong URL/route mismatch
- 400 INVALID_JSON: payload formatting issue
- Missing selection headers on `/sub`: runtime contract regression
