# Incident Playbook

## Trigger: ASN concentration collapse
- Symptom: repeated `DEGRADED_ASN_CONCENTRATION`
- Action:
  1. Ingest broader candidate set (multi-ASN)
  2. Temporarily raise cap only if SLO breach is severe
  3. Confirm recovery by policy endpoint

## Trigger: stale data
- Symptom: `STALE_DATA` reason dominates
- Action:
  1. Verify candidate ingestion timestamps
  2. Lower staleness threshold only with caution
  3. Re-run policy tests

## Trigger: fallback exhaustion
- Symptom: `CHAIN_EXHAUSTED`
- Action:
  1. Verify lane list generation
  2. Raise `MAX_FALLBACK_DEPTH` within approved bounds
  3. Monitor latency impact
