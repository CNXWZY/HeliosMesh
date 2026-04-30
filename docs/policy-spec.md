# Policy Specification (V1)

## Policy Version
`v1.0.0`

## Ordered Criteria (highest first)
1. Availability (candidate must be healthy + non-stale)
2. Success rate (descending)
3. Latency (ascending)
4. Diversity cap check (ASN concentration)
5. Stable tie-breaker (`host:port` lexical)

## Deterministic Score
`score = successRate * 1000 - latencyMs`

## Concentration Check
- Compute max ASN share in candidate pool: `maxShare = max(asnCount)/poolSize`
- If `maxShare > asnCap`: select best candidate but mark `DEGRADED_ASN_CONCENTRATION`

## Trust Tier Role (V1)
- Trust tier is currently informational/observability metadata.
- It is preserved in candidate records and logs for future weighting in V2.

## Reason Codes (runtime-aligned)
- `PRIMARY_POLICY`
- `DEGRADED_ASN_CONCENTRATION`
- `POOL_EMPTY`
- `NO_VALID_CANDIDATE`
- `STALE_DATA`
- `CHAIN_EXHAUSTED`

## Degraded Trigger Rules
- Pool empty after validation
- All candidates stale or quarantined
- ASN concentration breach in otherwise healthy pool

## Tie-breakers
1. Higher score
2. Lower latency
3. Lexical `host:port`
