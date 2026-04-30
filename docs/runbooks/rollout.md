# Rollout Runbook

## Dry Run
1. `npm run lint`
2. `npm run test`
3. `npm run lint:docs`
4. `npm run build`
5. `npm run verify:release`

## Policy Rollout
1. Set env vars (`DIVERSITY_ASN_CAP`, `MAX_FALLBACK_DEPTH`, `HEALTH_STALENESS_MS`, `POLICY_VERSION`)
2. Ensure KV binding `C` is configured in Cloudflare Worker
3. Deploy with `npm run deploy`
4. Validate via `/health`, `/api/config`, `/api/policy/select`

## Rollback
1. Revert env vars to previous known-good values
2. Restore prior KV config snapshot if needed
3. Redeploy
4. Re-run integration tests
