# Architecture Invariants (V1)

## Immutable Contracts
1. **Control plane remains Cloudflare Worker-hosted**.
2. **Selection must be deterministic** for the same input set and policy config.
3. **Fallback is bounded** by `MAX_FALLBACK_DEPTH` and must emit reason codes.
4. **Subscription output supports VLESS + Trojan + xhttp toggles**.
5. **Policy decisions must be observable** (`policyVersion`, `reasonCode`, score summary).
6. **Candidate ingestion must preserve provenance** (`sourceId`, `trustTier`) and reject invalid records.
7. **Stale health data is never used** beyond configured staleness budget.

## Degraded Mode Contract
- Degraded mode can trigger only when concentration cap is breached, no healthy candidates remain, or stale data blocks all options.
- Degraded mode must include explicit reason code in response headers and logs.

## Compatibility Guarantees
- Existing route contracts remain stable across V1 patch releases.
- Env var names listed in parity matrix are backward compatible in V1.
