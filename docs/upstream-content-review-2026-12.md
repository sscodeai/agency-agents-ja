# Upstream Content Review — 2026-12

Scope: clear the legacy `pending` queue in `upstream-content-lock.json` and
record the decision for each path.

- Reviewed against: `msitarzewski/agency-agents@dca2ec4` (2026-12-04)
- Pending paths at start: 95
- Pending paths after review: 0

## Method

For each pending path:

1. Compare the local adapted agent with the upstream body at the current blob.
2. Read the upstream commits that landed after the local adaptation date.
3. Decide whether the change is a rule change that applies to the condensed
   Japanese version, or a code-example fix that has no local counterpart.
4. Port applicable rules into the local agent, then record the reviewed blob.

Most upstream changes in this sweep were fixes to code examples (SQL,
TypeScript, Python, shell) that the Japanese adaptations do not include. Those
paths were accepted without a body change. The paths below had rules that
apply regardless of the code sample, so the local guardrails were extended.

## Content updates

| Agent | Upstream change reflected |
| --- | --- |
| `security/security-senior-secops.md` | JWT must validate `iss` / `aud` / `exp` / `nbf`; IdP issuer and audience are explicit configuration; nested credentials are redacted from structured logs |
| `security/security-appsec-engineer.md` | Dependency scans must prove they completed; malformed stored credential records are rejected instead of throwing |
| `security/security-architect.md` | Validate the complete username and reject unexpected request fields; require JWT expiry and audit subject claims |
| `security/security-secrets-credential-engineer.md` | PR secret scans need the right token and must not treat a skipped scan as success; Vault dynamic DB grants stay least-privilege |
| `security/security-threat-detection-engineer.md` | Evaluate nested detections; attacker-controlled fields must not disable exclusions; exclusions carry history, approval, and expiry |
| `security/security-blockchain-security-auditor.md` | Verify token decimals and amount scaling; a decimals mismatch is Critical |
| `security/security-cloud-security-architect.md` | Default-deny network policy covers egress as well as ingress |
| `security/security-incident-responder.md` | Triage directories are private and created atomically; evidence owner and mode are checked |
| `security/security-threat-intelligence-analyst.md` | Normalize IOCs before private-IP filtering; preserve case-sensitive paths, CSV record boundaries, and STIX pattern/type matching |
| `testing/testing-tool-evaluator.md` | Use a monotonic clock for latency, exclude HTTP errors from success latency, validate TCO inputs, normalize functionality scores, and define tie-breaks |
| `testing/testing-workflow-optimizer.md` | Exclude zero-cost baselines and undefined durations from savings comparisons; keep step identity stable when names repeat |
| `support/support-finance-tracker.md` | Do not report unconverged IRR; preserve payback boundaries and state aggregate variance and scenario ranges |
| `specialized/specialized-model-qa.md` | Calibration rejects undefined or out-of-range observations; SHAP/discrimination reports use the prediction fallback; drift handles constant baselines and out-of-range PSI |
| `engineering/engineering-rag-pipeline-engineer.md` | Enforce chunk bounds for text without spaces; keep embedding responses aligned with chunk indices; verify hybrid-search bindings, limits, and row mappings |
| `engineering/engineering-backend-architect.md` | Validate the OpenAPI/schema contract and keep category/product ordering and examples consistent |
| `engineering/engineering-data-engineer.md` | Order Silver/Gold updates by source version, preserve physical source provenance, and bound Gold refresh/watermark |
| `engineering/engineering-frontend-developer.md` | Type table columns, make actions keyboard-accessible, and position virtualized rows inside a sized container |
| `project-management/project-management-experiment-tracker.md` | Prespecify significance level, power, MDE, sample size, and stopping rule; record null, negative, and inconclusive results as valid findings without significance quotas |
| `testing/testing-accessibility-auditor.md` | Include the relevant WCAG 2.1 criteria in a WCAG 2.2 audit baseline and state the target version/level |
| `engineering/engineering-payments-billing-engineer.md` | Keep webhook events recoverable across worker crashes with inbox/claim/retry/ordering, and prevent old events from rolling state back |
| `specialized/identity-graph-operator.md` | Ignore digitless phone evidence, validate evidence weights and comparison scores, and state the default exact comparator; missing fields must not inflate certainty |
| `support/support-support-responder.md` | Treat empty ticket reports honestly, limit overdue outreach to known statuses, align cutoffs to the report timezone, and compare year-crossing trends by calendar period |
| `design/design-inclusive-visuals-specialist.md` | Build video prompts from the supplied scene, characters, and constraints instead of adding generic inclusive language |

## Accepted without a body change

The remaining paths were reviewed and accepted because the upstream change was
confined to a code sample or to a helper that the Japanese adaptation does not
reproduce. No local rule was removed or contradicted.

## Follow-up

Deepening the 183 agents in `scripts/adapted-depth-backlog.txt` remains a
separate workstream. When one of those agents is deepened, re-check its upstream
body for rules that were skipped in this sweep.
