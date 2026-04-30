# DEPLOY_CHECKLIST

## 1) Preconditions
- [ ] Cloudflare Worker project created
- [ ] KV namespace created
- [ ] KV bound as `C`
- [ ] `wrangler.toml` env vars reviewed
- [ ] Team has rollback snapshot process (kv-export/kv-import)

## 2) Local Quality Gates (must pass)
- [ ] `npm run lint:docs`
- [ ] `npm run lint`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `npm run verify:release`

## 3) Pre-deploy State Backup
- [ ] `WORKER_URL=https://<current-worker>.workers.dev OUT=predeploy-snapshot.json npm run kv:export`
- [ ] Snapshot archived securely

## 4) Deploy
- [ ] `npm run deploy`
- [ ] Deployment ID recorded

## 5) Post-deploy Smoke
- [ ] `WORKER_URL=https://<new-worker>.workers.dev npm run smoke`
- [ ] `/health` returns 200
- [ ] `/panel` returns 200
- [ ] `/api/config` read/write succeeds
- [ ] `/api/preferred-ips` CRUD succeeds
- [ ] `/sub` returns payload and required headers

## 6) Rollback (if needed)
- [ ] `WORKER_URL=https://<worker>.workers.dev IN=predeploy-snapshot.json npm run kv:import`
- [ ] Re-run smoke until all green

## 7) Sign-off
- [ ] QUALITY_REPORT reviewed
- [ ] Release notes published
- [ ] On-call notified
