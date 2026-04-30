# HeliosMesh

HeliosMesh is a Cloudflare Worker project focused on heterogeneous egress policy and resilient subscription routing.

## Current status
- KV-backed state (with memory fallback) for runtime config and preferred IPs
- Core modules: registry, policy, subscription, fallback, observability
- Management panel + APIs

## Runtime routes
- `GET /health`
- `GET /panel`
- `GET /api/config`
- `POST /api/config`
- `GET /api/preferred-ips`
- `POST /api/preferred-ips`
- `PUT /api/preferred-ips`
- `DELETE /api/preferred-ips`
- `POST /api/candidates/validate`
- `POST /api/policy/select`
- `POST /api/fallback/plan`
- `POST /sub`

## Contracted errors
- `400 INVALID_JSON`
- `400 INVALID_CONFIG`
- `400 INVALID_PREFERRED_IPS`
- `400 INVALID_DELETE_PAYLOAD`
- `401 UNAUTHORIZED`
- `403 FORBIDDEN`
- `405 METHOD_NOT_ALLOWED`
- `404 NOT_FOUND`
- `503 AUTH_NOT_CONFIGURED`
## Auth model
- Admin routes require `Authorization: Bearer <ADMIN_TOKEN>`
- Admin routes: `/panel`, `/api/config`, `/api/preferred-ips`, `/api/candidates/validate`, `/api/policy/select`, `/api/fallback/plan`
- Public routes: `/health`, `/sub`

## Quality gates
- `npm test`
- `npm run lint`
- `npm run lint:docs`
- `npm run build`
- `npm run verify:release`

## Operations
- Export KV snapshot: `WORKER_URL=... npm run kv:export`
- Import KV snapshot: `WORKER_URL=... npm run kv:import`
- Post-deploy smoke: `WORKER_URL=... npm run smoke`
- API contract: `docs/api/openapi.yaml`
- Deploy checklist: `DEPLOY_CHECKLIST.md`
- Smoke regression runbook: `docs/runbooks/smoke-regression.md`
- Env template: `.env.example`
