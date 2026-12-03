# Changelog

All notable changes to `agency-agents-ja` are recorded here.

## Unreleased

- Synced `engineering/engineering-database-optimizer.md` with upstream's safe-migration corrections: DDL still takes a brief `ACCESS EXCLUSIVE` lock, so cap it with `SET LOCAL lock_timeout`; `CREATE INDEX CONCURRENTLY` must run outside a transaction and an INVALID index is dropped before retry; DOWN migrations reverse the order; PostgreSQL 11+ constant-default `ADD COLUMN` is metadata-only; the same steps do not transfer unchanged to MySQL, SQL Server, or Oracle. Added `## 作業手順`, removed the file from the adapted-depth backlog, and moved the path from the content lock's pending queue to reviewed (96 pending paths). Bumped the declared upstream baseline to `msitarzewski/agency-agents@6eb9263` (2026-12-03).
- Refreshed `scripts/convert-outputs.sha256` after the testing agent sync, so `Check Tools Consistency` matches the current `testing-api-tester` and `testing-performance-benchmarker` bodies.
- Documented DeepSeek Harness in `integrations/README.md` with the `DSH_HOME` / `DSH_SKILLS_DIR` install paths, matching the existing `tools.json`, `dsh/README.md`, and installer support.
- Added `upstream-content-lock.json` and `scripts/check-upstream-content.js`: path parity now has a body-level counterpart. Each adapted agent records the upstream blob it was reviewed against (184 reviewed / 99 pending at bootstrap); `report:upstream-content` prints the review queue and `accept:upstream-content` records a review. CI fails when an upstream body changes without a review, including for paths that are still pending. `check-upstream-content:local` enforces lock completeness without needing an upstream ref.
- Added an adapted-depth ratchet to `scripts/check-adapted-quality.js`: adapted agents need `## 作業手順` and at least 56 lines. The 185 legacy thin agents are listed in `scripts/adapted-depth-backlog.txt`; a new thin agent fails, and an entry that no longer needs the exemption also fails so it is removed.
- Documented the upstream review workflow, the lock format, the bootstrap caveat, and the depth ratchet in `docs/upstream-content-sync.md` and `CONTRIBUTING.md`.
- Added `scripts/test-maintenance-cli.sh` to assert `--help`, unknown-option handling, `--report`, and `--write-backlog` for the new maintenance scripts. Unknown options now print usage to stderr, matching `convert.sh` / `install.sh`.
- Synced `testing/testing-api-tester.md` with upstream isolation and cleanup rules: unique test data, `finally` cleanup, 204/404 delete handling, required credentials, a separate rate-limit account, URL-encoded injection payloads, per-request latency including response body transfer, and the rule that a non-500 response does not prove SQL injection safety.
- Synced `testing/testing-performance-benchmarker.md` with upstream Web Vitals and k6 guidance: LCP ≤ 2.5s / INP ≤ 200ms / CLS ≤ 0.1 at field p75 by mobile/desktop, lab measurements for diagnosis only, thresholds for business checks, and `N/A` handling when no requests finish. Both agents moved from the content lock's pending queue to reviewed, leaving 97 pending paths.

- Added two workflows: `workflows/japan-market-entry-readiness.yaml` (market research → entry/localization → pricing → legal → security → 90-day plan) and `workflows/collaboration-integration-review.yaml` (requirements → security → cross-tool integration → API test → observability → rollout).
- Added evaluation fixtures for the Japan market entry/localization strategist and the cross-tool collaboration integration engineer. They cover fabricated market data, translation-only launches, legal overconfidence, partner economics, notification fan-out, webhook signature verification, retry/idempotency, and tenant/PII boundaries.
- Added role boundary notes between the Japan market researcher, market-entry/localization strategist, and product marketing manager, and between the single-tool LINE WORKS integrator and the cross-tool collaboration integration engineer.
- Made the converted-output manifest check strict on pull requests. `Check Tools Consistency` now fails when `scripts/convert-outputs.sha256` is stale, instead of letting the PR pass and failing only on the post-merge `main` push.
- Added one Japan-original agent: 日本企業コラボツール連携エンジニア (`engineering/engineering-japanese-collaboration-integration-developer.md`), covering cross-tool Chatwork / Slack / Microsoft Teams / LINE WORKS integration architecture. Expanded the existing adapted 日本市場参入・ローカライゼーション戦略家 (`marketing/marketing-china-market-localization-strategist.md`) with the six-layer localization model, P0–P5 GTM, pricing/billing, partner shortlist and compliance/trust checklists, instead of adding a separate overlapping market-entry agent. Also deepened the existing adapted 日本向け LINE ミニアプリ開発者 (`engineering/engineering-wechat-mini-program-developer.md`) with LIFF / LINE Login / ID token verification, Messaging API, payment and reservation failure handling, release and review operations. These changes were informed by Japan-relevant coverage gaps identified in the Chinese community edition and rewritten for Japanese platforms, regulations, and delivery workflows. Catalog: **412 agents (129 Japan-original, 283 upstream-aligned)**.
- Bumped the declared upstream baseline to `msitarzewski/agency-agents@8ae6164` (2026-11-08). Upstream's content batch 8 changed six agent bodies (experiment tracking significance quotas, data-engineer Silver ordering, api-tester user isolation, frontend table accessibility, performance-benchmarker INP/field percentiles, backend-architect category ordering); none has verbatim overlap with this repo's Japanese rewrites (0/6), so there is nothing to merge. No new agent paths or tooling.
- Bumped the declared upstream baseline to `msitarzewski/agency-agents@b859c51` (2026-11-05). Upstream's content batch 7 changed four agent bodies (senior SecOps Nginx example, identity-graph phone evidence, support finance tracker savings, testing workflow payback boundaries); none has verbatim overlap with this repo's Japanese rewrites (0/4), so there is nothing to merge. No new agent paths or tooling.
- 0.5.0 release notes are at [RELEASE-NOTES-0.5.0.md](RELEASE-NOTES-0.5.0.md).

## 0.5.0 - 2026-10-26

See [RELEASE-NOTES-0.5.0.md](RELEASE-NOTES-0.5.0.md) for the Japanese release notes.

- Added 日本向け電気設備エンジニア (`engineering/engineering-electrical-engineer.md`), adapted from the upstream Electrical Engineer: LV AC / -48 V DC, switchgear, batteries, standby generators, UPS, solar, earthing and lightning protection, plus SLD / BOQ / inspection review and software validation rules. Framed around 電気事業法, 電技・電技解釈, 内線規程, JIS, PSE, 消防法 and 建築基準法, with the 電気主任技術者 / 電気工事士 review boundary explicit. Catalog: **411 agents (128 Japan-original, 283 upstream-aligned)**.
- Bumped the declared upstream baseline to `msitarzewski/agency-agents@b37b5bb` (2026-10-24).
- Hardened the release path: `scripts/check-package.mjs` runs prepack, packs the tarball, installs it into a scratch consumer and verifies the name/version, all 410 agent bodies byte-for-byte, required files and the bin entry, with no `.npmrc` / `.env` / `node_modules` in the package. `npm run check:package` now runs before publish, and a `v*` tag that does not match `package.json` fails the release.
- Fixed `scripts/convert.sh` single-file outputs: `integrations/aider/CONVENTIONS.md` and `integrations/windsurf/.windsurfrules` were copied from `mktemp` files and stayed mode `600`; they are now `644`, and the "Wrote …" log prints the actual `$OUT_DIR` path instead of a hard-coded one.
- Bumped the declared upstream baseline to `msitarzewski/agency-agents@4e3ac3c` (2026-10-19). Agent-path coverage stays 282/282; upstream's content-fix batches 5-6 changed 26 agent bodies but have no verbatim overlap with this repo's Japanese rewrites.
- Added two Japan-original agents inspired by the Chinese community edition's issue #97: 日本向け組込みアルゴリズムエンジニア (`engineering/engineering-embedded-algorithm-engineer.md`) and 日本向け組込みアプリケーションエンジニア (`engineering/engineering-embedded-application-engineer.md`). Both are rewritten for Japanese automotive / industrial / medical products and state their boundaries against the existing firmware, Linux driver and algorithm roles. Catalog: 410 agents (128 Japan-original).
- `scripts/lint-agents.sh` now rejects `${task_prompt}`, `${hook_context}` and `${external_inputs_override}` in agent bodies, the three `${name}` placeholders Qwen Code substitutes into a SubAgent prompt at launch. Added `scripts/test-lint-qwen-placeholders.sh` and documented that Qwen Code 0.25.1 or later is required (earlier releases refuse to launch agents whose code examples contain `${…}`).
- Bumped the declared upstream baseline to `msitarzewski/agency-agents@652b269` (2026-10-15). Agent-path coverage is unchanged at 282/282.
- Ported two more upstream fixes: Hermes config matching strips YAML inline comments before comparing/splitting (so an existing commented entry is not re-added, a stale commented `disabled:` entry is removed, and a comment containing ` - ` is not split into fake entries) with six new regression cases; and the converted-outputs eval now verifies fenced-block split integrity for OpenClaw against `lib.sh`'s fence rules, with `scripts/test-convert-fence-model.sh`.
- Bumped the declared upstream baseline to `msitarzewski/agency-agents@4bce55a` (2026-10-13). Agent-path coverage is unchanged at 282/282; the upstream content-fix batches were assessed as not applicable (0 verbatim overlap with this repo's Japanese rewrites).
- Tightened the tooling checks against the upstream 2026-10-04 series: `check-runbooks.sh` rejects undeployable runbooks (empty metadata, non-string slugs, empty roster/agents, non-object entries); `build-hermes-plugin.py` folds indented frontmatter continuations and strips quotes once on the finished value; `install.sh` avoids SIGPIPE in `slug_allowed`, refuses to replace a Hermes destination that is not an existing `agency-agents-router` plugin, strips trailing slashes, and replaces a symlinked destination with `rm -f`; the `--path` collision error names the two conflicting tools.
- Added `scripts/check-agent-originality.sh` (entity-neutralized 8-word shingles; warns at 20%, fails at 40%) and wired it into the lint workflow for changed files, and fixed the changed-file pathspecs to use `:(glob)` so nested agents (e.g. `game-development/unity/*.md`) are selected. `check-divisions.sh` now proves the workflow pathspecs cover every tracked agent.
- Added the upstream fixture tests: folded frontmatter, unclosed frontmatter, parallel-conversion failure, install selection completeness, failed parallel worker logs, Hermes destination safety, and `--path` collisions across auto-detected tools. Wired into `scripts/validate.sh` and npm.
- Adapted three new upstream agents: ServiceNow 開発者メンター (`engineering/engineering-servicenow-developer-mentor.md`), デベロッパーコミュニティビルダー (`marketing/marketing-developer-community-builder.md`), and プロダクト DX エンジニア (`product/product-dx-engineer.md`). Upstream agent parity is 282/282 again.
- Fixed `scripts/lib.sh` `fence_closes_p`, shared by `scripts/lint-agents.sh` and the OpenClaw split in `scripts/convert.sh`: a closing fence may be indented up to three spaces whatever the opener's indent (CommonMark/GitHub), and a run with an info string (` ```python `) does not close a block. Both were wrong. Added `scripts/test-lint-fences.sh`.
- Added the upstream frontmatter / fence lint guards: a missing closing `---`, folded YAML values, empty required fields, fences nested at equal length (with real line numbers), and blocks left open to end of file.
- Assessed the upstream content-fix batch (#968–#1026, 69 agents) as not applicable: none of the upstream-added content appears in this repo's Japanese rewrites (0/69 overlap), so there is nothing to merge.
- Disambiguated three pairs of agents that shared the same frontmatter `name:` (which makes name-keyed hosts load only one of them): the Baidu-derived SEO agent is now テクニカル SEO スペシャリスト, the Douyin-derived one is now TikTok LIVE コマース ストラテジスト, and the upstream developer advocate is now デベロッパーエクスペリエンス / DevEx スペシャリスト. Added `scripts/check-duplicate-names.js`, wired into `scripts/validate.sh` and `npm run check:duplicate-names`, so the collision cannot return.
- Fixed `scripts/lint-agents.sh`, which required the English section headings `Identity` / `Core Mission` / `Critical Rules` and therefore flagged every Japanese-first agent three times (1207 warnings). Recommended sections now match Japanese or English, dropping the run to 3 warnings — all of them real.
- Added a Japan-original agent: 日本向け旅行プランナー (`specialized/specialized-japan-travel-planner.md`), covering domestic travel and inbound guests with day-by-day itineraries, booking deadlines, seasonal peaks, contingencies, and accessibility / dietary / payment constraints.
- Added DeepSeek Harness (`dsh`) as a 19th integration target. `scripts/convert.sh --tool dsh` writes `agency-<slug>/SKILL.md` skills to `integrations/dsh/`, and `scripts/install.sh --tool dsh` installs them to `${DSH_HOME:-~/.dsh}/skills` (user-wide) or `DSH_SKILLS_DIR` (project scope). Wired into `tools.json`, `scripts/check-tools.sh`, `scripts/check-generated-integrations.js`, `scripts/test-convert-outputs.sh`, and `scripts/test-install.sh`.
- Fixed the Hermes installer, which printed `[OK] enabled plugin` while leaving `agency-agents-router` disabled or absent on real Hermes configs. The `plugins:` block now ends only at a top-level key (not a column-0 `# ====` banner), the `enabled:` sub-block is bounded at its first sibling, stale entries are swept out of `disabled:`, inline `[]` / `[a,b]` and trailing comments are handled, and uneditable shapes bail with a warning instead of reporting success. `scripts/check-hermes-config-rewrite.py` now runs 16 regression cases, including Hermes' own config shape.
- Bumped the declared upstream baseline to `msitarzewski/agency-agents@68f0153` (2026-09-28). No upstream agent paths changed.
- Added `evals/`, behaviour evaluation fixtures for the Japanese marketing search-growth agents, with `scripts/check-evals.js`, `npm run check:evals`, and validation wired into `scripts/validate.sh`. Fixtures follow the `SEARCH-GROWTH-STACK.md` evidence protocol.
- Added `.github/workflows/release.yml` so `v*` tags publish to npm through Trusted Publishing (OIDC, provenance) without a stored token.
- Fixed `release.yml`, which used a Markdown-style `>` comment block: YAML read it as a folded scalar, so the file never parsed, GitHub marked the workflow invalid, and every push to `main` produced a failed run with no logs. Added `scripts/check-github-workflows.js`, which parses every file under `.github/workflows/` and checks `name` / `on` / `jobs`, `runs-on`, and that each step has exactly one of `uses` or `run`. Wired into `scripts/validate.sh`, `npm run check:github-workflows`, and the maintenance tests.
- Added two Japan-original agents: 日本向け動画プロンプトエンジニア (`design/design-video-prompt-engineer.md`) and 日本向け鑑定・真贋評価アドバイザー (`specialized/specialized-authenticity-appraiser.md`).
- Deepened `specialized/healthcare-marketing-compliance.md` with pharma, medical device, OTC, health food, and Medical Advertising Guidelines applicability coverage instead of adding a duplicate healthcare marketing agent.
- Added the `Feature Request` issue template and corrected the division list in `new-agent-request.yml` to match `divisions.json`.
- Some of the subjects above were informed by the Chinese community edition `agency-agents-zh` (its evaluation fixtures, release automation, and agent coverage gaps). Nothing was copied: every file was rewritten for Japanese platforms, regulations, and delivery workflows.

## 0.4.0 - 2026-08-13

- Updated upstream coverage to `msitarzewski/agency-agents@ebe9c99` as of 2026-08-08.
- Expanded the catalog to 385 agents: 115 Japan-original and 270 upstream-aligned adapted agents.
- Added the `gis/` and `healthcare/` divisions, including GIS specialists, clinical evidence, healthcare innovation, and sovereign health systems agents.
- Added newly adapted upstream roles across engineering, security, legal, testing, game development, and specialized divisions, including Economy Designer, Privacy Engineer, LLM Post-Training Engineer, Data Visualization Engineer, UI Finish-Gate Reviewer, Rust Refactoring Specialist, RAG Pipeline Engineer, GaussDB Expert Engineer, and Japanese Timely Disclosure Reviewer.
- Added Codex, Osaurus, Hermes, Mistral Vibe, and ZCode integration support.
- Hardened release validation with generated integration checks, division/tool/runbook consistency checks, workflow YAML validation, package file checks, and a standard `npm test` script.
- Improved install and conversion tooling for selective installs, path overrides, deterministic generated outputs, and stale integration detection.
- Expanded README, integration docs, and contribution guidance for upstream parity, package publishing, and content boundary rules.

## 0.3.0 - 2026-06-06

- Updated upstream coverage to `msitarzewski/agency-agents@main` as of 2026-06-06.
- Added 25 newly covered upstream-aligned agents, raising upstream coverage from 184 to 209.
- Added the `security/` division with 10 adapted security agents for AppSec, cloud security, incident response, SecOps, detection engineering, and threat intelligence.
- Added Japan-original localized manufacturing and legacy security coverage, including an apparel factory planning agent.
- Expanded the catalog to 323 agents: 114 Japan-original and 209 upstream-aligned adapted agents.
- Added `security/` support to generation, validation, conversion, installation, and upstream parity tooling.
- Quoted hex color frontmatter values and added validation to keep frontmatter compatible with standard YAML parsers.

## 0.2.0 - 2026-05-26

- Completed Japanese market adaptation for all 184 upstream-aligned agents.
- Added Japan-original agents inspired by `agency-agents-zh`, including IoT, finance fraud, city tech, retail media, and travel operations roles.
- Expanded the catalog to 293 agents: 109 Japan-original and 184 upstream-aligned adapted agents.
- Added README acknowledgement for upstream `agency-agents` and Chinese `agency-agents-zh` inspirations.
- Added README stat synchronization tooling and SSCodeAI article links.
- Standardized the specialized technical translator agent naming.

## 0.1.0 - 2026-05-24

- Added 97 Japan-market original agents for SIer, SaaS, manufacturing DX, public sector, compliance, support, finance, HR, sales, and marketing workflows.
- Added 169 upstream-aligned skeleton agents mapped to `msitarzewski/agency-agents@main` as of 2026-05-24.
- Added 27 machine-readable workflows under `workflows/` with synchronized examples under `examples/`.
- Added `source`, `upstream_path`, `upstream_name`, and `translation_status` frontmatter conventions.
- Added generated catalogs for agent list, translation progress, and upstream coverage.
- Added validation for agent frontmatter, workflow role references, generated docs, and forbidden non-Japan localization drift.
