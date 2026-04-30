# V1 Parity Matrix

## Scope Lock
This matrix is the authoritative V1 scope contract.

| Area | Item | Status | Notes |
|---|---|---|---|
| Routes | `GET /health` | Must | Runtime health endpoint |
| Routes | `GET /panel` | Must | Management UI |
| Routes | `POST /api/candidates/validate` | Must | Candidate validation + provenance |
| Routes | `POST /api/policy/select` | Must | Deterministic selection output |
| Routes | `POST /sub` | Must | Multi-protocol subscription payload |
| Config | Protocol toggles (`ENABLE_VLESS`, `ENABLE_TROJAN`, `ENABLE_XHTTP`) | Must | Env/KV driven flags |
| Config | Diversity cap (`DIVERSITY_ASN_CAP`) | Must | Healthy-mode concentration constraint |
| Config | Fallback depth (`MAX_FALLBACK_DEPTH`) | Must | Bounded fallback behavior |
| Config | Health staleness budget (`HEALTH_STALENESS_MS`) | Must | Score freshness enforcement |
| API | Preferred candidate CRUD | Must | `GET/POST/PUT/DELETE /api/preferred-ips` |
| API | Config CRUD-lite | Must | `GET/POST /api/config` |
| Observability | Reason codes + policy version | Must | Required for triage |
| Release | Evidence index + strict gate | Must | Block release on missing proofs |

## Out of Scope (V1)
- REALITY-equivalent behavior claims
- Unbounded fallback chains
- Manual-only QA criteria
