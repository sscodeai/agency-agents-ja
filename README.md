# agency-agents-ja

[![npm](https://img.shields.io/npm/v/agency-agents-ja.svg)](https://www.npmjs.com/package/agency-agents-ja)
[![release](https://img.shields.io/github/v/release/sscodeai/agency-agents-ja.svg)](https://github.com/sscodeai/agency-agents-ja/releases)
[![CI](https://github.com/sscodeai/agency-agents-ja/actions/workflows/ci.yml/badge.svg)](https://github.com/sscodeai/agency-agents-ja/actions/workflows/ci.yml)
[![license](https://img.shields.io/github/license/sscodeai/agency-agents-ja.svg)](LICENSE)

**Language**: [English](#english) | [日本語](#日本語)

**Latest release**: [v0.5.0 — 411 agents / 19 tools](RELEASE-NOTES-0.5.0.md) (2026-10-26)

---

## English

Japanese community edition of [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents).

A library of AI specialist agents and workflows for Japanese IT delivery: SIer (system integrator) work, custom development, in-house SaaS, EC, manufacturing DX, and public-sector projects. It preserves upstream agent paths for compatibility while adding Japan-market originals for SIer, SaaS, manufacturing DX, and public-sector workflows.

### Stats

| Metric | Count |
| --- | --- |
| Total agents | <!-- AUTOGEN:TOTAL -->413<!-- /AUTOGEN:TOTAL --> |
| ⭐ Japan-market originals | <!-- AUTOGEN:JAPAN -->129<!-- /AUTOGEN:JAPAN --> |
| Upstream-aligned (adapted to Japan) | <!-- AUTOGEN:UPSTREAM -->284<!-- /AUTOGEN:UPSTREAM --> |
| Upstream skeleton backlog | <!-- AUTOGEN:SKELETON -->0<!-- /AUTOGEN:SKELETON --> |
| Workflows (`workflows/`) | <!-- AUTOGEN:WORKFLOWS -->29<!-- /AUTOGEN:WORKFLOWS --> |
| Categories | <!-- AUTOGEN:CATEGORIES -->22<!-- /AUTOGEN:CATEGORIES --> |
| Supported tools (`tools.json`) | <!-- AUTOGEN:TOOLS -->21<!-- /AUTOGEN:TOOLS --> |
| Upstream baseline | `msitarzewski/agency-agents@589a1bb` as of 2026-12-28 |

> **<!-- AUTOGEN:TOTAL -->413<!-- /AUTOGEN:TOTAL --> ready-to-use AI specialist agents** for Japanese IT delivery — engineering, GIS, healthcare, design, marketing, product, game development, security, finance, legal, support, and more. This is not a generic prompt dump: each agent has a role, operating rules, workflow assumptions, and concrete deliverables tuned for Japanese teams.

### Quick install

```bash
# npm / npx
npx agency-agents-ja install
npx agency-agents-ja install --tool claude-code

# Auto-detect installed tools and install matching agents
./scripts/install.sh

# Or install for a specific tool
./scripts/install.sh --tool claude-code
./scripts/install.sh --tool copilot
./scripts/install.sh --tool antigravity
./scripts/install.sh --tool gemini-cli
./scripts/install.sh --tool opencode
./scripts/install.sh --tool openclaw
./scripts/install.sh --tool cursor
./scripts/install.sh --tool aider
./scripts/install.sh --tool windsurf
./scripts/install.sh --tool qwen
./scripts/install.sh --tool zcode
./scripts/install.sh --tool qwenpaw
./scripts/install.sh --tool kimi
./scripts/install.sh --tool codex
./scripts/install.sh --tool codewhale
./scripts/install.sh --tool osaurus
./scripts/install.sh --tool hermes
./scripts/install.sh --tool vibe
./scripts/install.sh --tool dsh
./scripts/install.sh --tool trae
./scripts/install.sh --tool mcode
```

Supported tools are Claude Code, GitHub Copilot, Antigravity, Gemini CLI, OpenCode, OpenClaw, Cursor, Aider, Windsurf, Kimi Code, Qwen Code, ZCode, QwenPaw, Codex, CodeWhale, Osaurus, Hermes, Mistral Vibe, DeepSeek Harness, Trae, and MiniMax Code. Some tools need generated integration files first:

```bash
./scripts/convert.sh
```

Tool notes:
- **Claude Code / GitHub Copilot**: copy native `.md` agent files directly.
- **Cursor / OpenCode / Aider / Windsurf / Qwen Code**: project-scoped installs. Run the installer from the target project directory.
- **Aider**: installs a compact `CONVENTIONS.md` roster index. Load one agent's full instructions with `/read-only <path shown in the index>` when needed.
- **Antigravity / Gemini CLI / OpenClaw / Kimi Code / ZCode / QwenPaw / Codex / CodeWhale / Osaurus / Hermes / Mistral Vibe / DeepSeek Harness / Trae / MiniMax Code**: require generated files under `integrations/`; run `./scripts/convert.sh` before installing.
- **Hermes**: installs one lazy-router plugin (`agency-agents-router`) instead of preloading the full roster.
- **OpenClaw**: recommended when you want multi-agent workspaces with explicit identity, capability, and summary files.
- **Qwen Code**: after install, run `/agents manage` or restart the session so new subagents are picked up. Requires Qwen Code 0.25.1 or later — earlier releases can't launch agents whose code examples contain `${…}` placeholders.
- **ZCode**: installs user-wide by default; set `ZCODE_AGENTS_DIR=.zcode/agents` for a project-scoped install.

For OpenClaw, agents are converted into `SOUL.md` + `AGENTS.md` + `IDENTITY.md` workspaces:

```bash
./scripts/convert.sh --tool openclaw
./scripts/install.sh --tool openclaw
openclaw gateway restart
```

### Installer options

`./scripts/install.sh` (and `npx agency-agents-ja install`) accepts these selection, destination, and behavior flags:

| Flag | Purpose |
| --- | --- |
| `--tool <a,b>` | Install only the named tool or comma-separated tools. |
| `--division <a,b>` | Install only the selected divisions. |
| `--agent <id,id>` | Install only the selected agents (slug, display name, or file stem). |
| `--agents-file <path>` | Read agent ids from a file, one per line; blank lines and `#` comments are ignored. |
| `--path <dir>` | Override the destination for the selected tools. Tools that write the same filenames cannot share one `--path`. |
| `--link` | Symlink instead of copying where supported. MiniMax Code still copies because it does not load linked skill files. |
| `--list [tools\|teams\|agents]` | Print the supported tools, divisions, or agents and exit. |
| `--dry-run` | Print the install plan without writing files. |
| `--no-interactive` | Skip the interactive selector; use this in scripts and CI. |
| `--parallel` / `--jobs N` | Run tools in parallel with buffered output (default jobs: CPU count). |
| `--no-convert` | Do not auto-run `convert.sh` when generated integration files are missing. |
| `--help` | Show the full usage. |

Without `--tool`, the installer scans for installed tools and installs into detected destinations; in a terminal it opens an interactive wizard unless `--no-interactive` is given. For tools that need generated files, `scripts/install.sh` runs `scripts/convert.sh` automatically unless `--no-convert` is set.

### Re-installing and user files

When you install again:

- A file the installer previously wrote is updated when it is unchanged.
- A file you edited after installation is **kept** and reported; the installer does not overwrite it.
- A file with no install record (for example from an older install) is backed up under `~/.local/state/agency-agents/backups/` before it is updated, and the installer prints the backup path.
- Install records are stored per tool under `~/.local/state/agency-agents/records/<tool>/`. To let the installer replace a kept file, move your copy away or restore it from the backup, then run the installer again. To reset all records for one tool, remove its records folder and install again; existing files are backed up first.
- Agent folders that are symlinks are skipped, so the installer never writes through them into another tool's or user's folder.
- Hermes is the exception: its `agency-agents-router` plugin folder is replaced as a whole. The installer refuses to replace a folder that does not look like an existing Agency plugin.
- Trae installs to `~/.trae/skills/`, or `~/.trae-cn/skills/` when only `~/.trae-cn` exists; use `TRAE_SKILLS_DIR` or `--path` for a project.
- MiniMax Code installs to `${MINIMAX_DATA_DIR:-~/.minimax}/skills/` (`MAVIS_DATA_DIR` is the fallback). If an older `~/.mavis` folder still holds data and `~/.minimax` is empty, the installer stops and asks you to open the MiniMax Code desktop app once; use `--path` only if you intentionally skip that check.

The `source:` frontmatter field on every agent file marks whether it is `japan-original` (independently designed for the Japanese market) or `upstream` (derived from the upstream agent inventory; see [Translation status](#translation-status) below). [AGENT-LIST.md](AGENT-LIST.md) renders ⭐ for Japan originals.

Maintenance references:
- [TRANSLATION-PROGRESS.md](TRANSLATION-PROGRESS.md) tracks adapted / translated / skeleton counts.
- [UPSTREAM-COVERAGE.md](UPSTREAM-COVERAGE.md) checks local frontmatter coverage.
- [docs/localization-review-checklist-ja.md](docs/localization-review-checklist-ja.md) defines the Japanese `adapted` quality bar.
- [evals/README.md](evals/README.md) holds the behaviour evaluation fixtures used to compare agent answers before and after a change.
- [docs/sscodeai-articles.md](docs/sscodeai-articles.md) links SSCodeAI blog / docs pages about this project.
- The scheduled `Upstream Parity` workflow compares this repo against upstream `main` and flags new upstream agent paths.

### What is Japan-specific here

The <!-- AUTOGEN:JAPAN -->129<!-- /AUTOGEN:JAPAN --> ⭐ Japan-market originals cover scenarios upstream does not address:

- **SIer / 受託開発**: requirements engineering, basic/detailed design, acceptance review (検収), change management, release sign-off, RFP response
- **Compliance**: 個人情報保護法 (APPI), インボイス制度 (invoice system), 電子帳簿保存法 (electronic bookkeeping), 適時開示 / TDnet / インサイダー情報管理, AI usage policy
- **Japanese platforms**: kintone, LINE WORKS, Chatwork / Slack / Microsoft Teams, Backlog / Redmine / Jira, Rakuten / Amazon Japan, note / Qiita / Zenn, Yahoo! JAPAN SEO, LINE Official Account, LINE ミニアプリ / LIFF
- **Manufacturing DX / public sector**: 工場 IoT, 自治体 DX, BCP, 内部統制
- **Market entry / localization**: 日本市場参入, 6 層のローカライズ, 価格・請求・パートナー GTM
- **New in 0.5.0**: CxO / 経営企画, 組込み・電気設備, 旅行・インバウンド, DevRel / DevEx, 技術 SEO / TikTok LIVE コマース
- **Workflows**: <!-- AUTOGEN:WORKFLOWS -->29<!-- /AUTOGEN:WORKFLOWS --> end-to-end workflows that chain agents together (e.g. `japanese-sier-requirements-review`, `acceptance-readiness-review`, `csv-data-migration-readiness`, `oss-localization-launch`, `oss-upstream-sync`)

### Translation status

The <!-- AUTOGEN:UPSTREAM -->284<!-- /AUTOGEN:UPSTREAM --> `source: upstream` agents are currently `translation_status: adapted` — derived from the upstream agent inventory but **rewritten** for the Japanese market rather than translated literally. Each one has a Japanese-language `description`, `役割`, `想定シーン`, and `必ず確認すること` tuned to SIer / SaaS / 受託 / 製造業 DX / 公共 sector contexts, plus the `upstream_path:` frontmatter pointing back to the upstream original for compatibility and audit.

We deliberately chose "adapted" over "literal translation":
- Literal translation of every upstream English prompt would be slower to produce and less useful for Japanese teams (English-centric examples, US-centric platforms, no 稟議/検収 framing).
- Adapted agents preserve the role-level intent (e.g. "Backend Architect") while replacing examples and workflow framing with Japanese equivalents.
- The upstream English prompt remains the source of truth for `role-level intent`; this repo is the source of truth for `Japanese-market execution`.

When upstream `main` adds or revises an agent, we treat that as an adaptation task in this repo. `translation_status` will move to `translated` only if we ever produce a literal translation in addition to the adaptation.

You can query the breakdown directly:

```bash
AGENT_DIRS=(
  academic company engineering project-management testing product marketing paid-media
  finance game-development gis healthcare hr design legal sales security
  spatial-computing support supply-chain research specialized
)

# Adapted (rewritten for Japan): currently <!-- AUTOGEN:ADAPTED -->284<!-- /AUTOGEN:ADAPTED -->
grep -rl '^translation_status: adapted'    "${AGENT_DIRS[@]}" | wc -l

# Literal translation of upstream prompt: currently 0
grep -rl '^translation_status: translated' "${AGENT_DIRS[@]}" | wc -l

# Untouched Japan-context placeholders: currently 0
grep -rl '^translation_status: skeleton'   "${AGENT_DIRS[@]}" | wc -l
```

For ongoing maintenance, run:

```bash
npm run generate
npm run validate
npm run check:adapted-quality
npm run check:evals
npm run test:maintenance
npm run check:upstream-parity
```

### Frontmatter schema

Every agent file has this frontmatter:

| Field | Required | Notes |
| --- | --- | --- |
| `name` | yes | Display name (Japanese) |
| `description` | yes | One-line summary |
| `emoji` | yes | Display metadata |
| `color` | yes | Display metadata |
| `source` | yes | `japan-original` or `upstream` |
| `upstream_path` | when `source: upstream` | Path of the corresponding file in [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) |
| `upstream_name` | optional | Original English name. Useful when the Japanese `name` diverges from the upstream concept (e.g. the upstream `Douyin Strategist` is repurposed as a Japan-market `TikTok Japan 戦略家` here). |
| `translation_status` | when `source: upstream` | `adapted` = role rewritten for Japanese market (most upstream agents in this repo). `translated` = literal translation of upstream prompt. `skeleton` = Japan-context placeholder, upstream prompt not yet translated or adapted. Absent on `japan-original`. |

`scripts/validate.sh` enforces all required fields, value constraints, and disallows `[upstream]`-prefixed `name` values (use the schema fields above instead).

### Quick start

Point any agent file at your AI coding tool:

```text
Use engineering/engineering-japanese-requirements-engineer.md to extract requirements
and acceptance criteria from this Backlog ticket.
```

Or run a multi-agent workflow via [`superpowers-ja`](docs/superpowers-ja-integration.md):

```text
Use superpowers-ja workflow-runner to execute
agency-agents-ja/workflows/japanese-sier-requirements-review.yaml.
ticket: PROJ-1234, spec: docs/spec.md
```

### Upstream framework docs (not yet localized)

In addition to agent files, this repo mirrors two upstream documentation directories verbatim in English:

- [`strategy/`](strategy/) — upstream's executive brief, playbooks, runbooks, and coordination templates
- [`integrations/`](integrations/) — integration guides and generated artifacts for the supported tool set

These are **not source-agent files** and **do not** carry `source:` frontmatter. `scripts/validate.sh` checks their packaging and runbook roster consistency, but not agent frontmatter or localization quality. They are kept in English at upstream parity so the two repos can be synced cleanly. Japanese-language adaptation of these framework docs is on the roadmap but not in this release.

### Acknowledgments

This repository is derived from [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) (MIT licensed). All upstream agent paths are preserved 1:1 under their original directories so the two repos can be compared file-by-file. We thank the upstream maintainers and contributors.

Some Japan-market originals were also informed by ideas and coverage gaps explored in the Chinese community edition, [jnMetaCode/agency-agents-zh](https://github.com/jnMetaCode/agency-agents-zh). Those concepts were not copied as-is; they were rewritten and localized for Japanese business, platforms, regulations, and delivery workflows. We thank the `agency-agents-zh` maintainers and contributors for their community work and inspiration.

### Related tools

- [`local-agent-toolkit`](https://github.com/jnMetaCode/local-agent-toolkit) — local-first memory, skill management, and run tracing for agents. Its `skillet` CLI can help organize agent / skill installation flows alongside this library.

### License

MIT

---

## 日本語

日本の IT 開発、SIer、受託開発、自社サービス、SaaS、EC、製造業 DX の現場で使える AI 専門家エージェント集です。

英文上流 [agency-agents](https://github.com/msitarzewski/agency-agents) の汎用 agent を日本語化・日本市場向けに移植・適配しつつ、中国語コミュニティ版 [agency-agents-zh](https://github.com/jnMetaCode/agency-agents-zh) の取り組みからも一部の領域設計や coverage gap の示唆を得て、SIer、受託開発、日本 SaaS、製造業 DX、公共 sector で使うための日本特化 agent として本土化しています。

> **<!-- AUTOGEN:TOTAL -->413<!-- /AUTOGEN:TOTAL --> 個の即戦力 AI 専門家 agent** — 工程、設計、QA、GIS / 地図・空間データ、healthcare、product、marketing、sales、support、legal、finance、security、製造業 DX、公共 sector など <!-- AUTOGEN:CATEGORIES -->22<!-- /AUTOGEN:CATEGORIES --> category を収録。単なる「あなたは専門家です」prompt ではなく、各 agent に役割、確認観点、作業手順、成果物、運用 guardrail を持たせています。

## プロジェクト規模

| AI agent | 上流由来 adapted | 日本市場 original | 対応 tool | Category | Workflow |
| ---: | ---: | ---: | ---: | ---: | ---: |
| **<!-- AUTOGEN:TOTAL -->413<!-- /AUTOGEN:TOTAL -->** | **<!-- AUTOGEN:UPSTREAM -->284<!-- /AUTOGEN:UPSTREAM -->** | **<!-- AUTOGEN:JAPAN -->129<!-- /AUTOGEN:JAPAN -->** | **<!-- AUTOGEN:TOOLS -->21<!-- /AUTOGEN:TOOLS -->** | **<!-- AUTOGEN:CATEGORIES -->22<!-- /AUTOGEN:CATEGORIES -->** | **<!-- AUTOGEN:WORKFLOWS -->29<!-- /AUTOGEN:WORKFLOWS -->** |

## これは何か

`agency-agents-ja` は、AI coding tool に読み込ませて使う**専門 role library** です。agent file には、identity、想定シーン、必ず確認すること、成果物、実務上の注意点がまとまっています。

普通の prompt との違い:

- 普通の prompt: 「あなたは backend expert です」と役割だけを指定する
- この repo の agent: **何を確認し、どの順序で考え、何を成果物として出すか**まで定義する

例:

- `security/security-appsec-engineer.md` は threat modeling、secure code review、SAST / DAST、developer enablement を扱う
- `project-management/project-management-meeting-notes-specialist.md` は議事録、決定事項、未決事項、action owner を日本の会議向けに整理する
- `supply-chain/supply-chain-garment-factory-planning-engineer.md` はアパレル工場の layout、capacity、設備、compliance を整理する

## Quick Start

### 方式 1: AI tool に一括 install

```bash
# npm / npx
npx agency-agents-ja install
npx agency-agents-ja install --tool claude-code

# install 済み tool を自動検出して入れる
./scripts/install.sh

# tool を指定して install
./scripts/install.sh --tool claude-code
./scripts/install.sh --tool copilot
./scripts/install.sh --tool openclaw
./scripts/install.sh --tool cursor
./scripts/install.sh --tool opencode
./scripts/install.sh --tool aider
./scripts/install.sh --tool windsurf
./scripts/install.sh --tool antigravity
./scripts/install.sh --tool gemini-cli
./scripts/install.sh --tool qwen
./scripts/install.sh --tool zcode
./scripts/install.sh --tool qwenpaw
./scripts/install.sh --tool kimi
./scripts/install.sh --tool codex
./scripts/install.sh --tool codewhale
./scripts/install.sh --tool osaurus
./scripts/install.sh --tool hermes
./scripts/install.sh --tool vibe
./scripts/install.sh --tool dsh
./scripts/install.sh --tool trae
./scripts/install.sh --tool mcode
```

対応 tool:

| Tool | 形式 | 備考 |
| --- | --- | --- |
| Claude Code | native `.md` agents | 直接 install |
| GitHub Copilot | native `.md` agents | 直接 install |
| Antigravity | `SKILL.md` | install script 対応 |
| Gemini CLI | extension + `SKILL.md` | `convert.sh` 後に install |
| OpenCode | `.md` agents | project-scoped |
| OpenClaw | `SOUL.md` + `AGENTS.md` + `IDENTITY.md` | multi-agent workspace |
| Cursor | `.mdc` rules | project-scoped |
| Aider | `CONVENTIONS.md` roster index | project-scoped |
| Windsurf | `.windsurfrules` | project-scoped |
| Kimi Code | YAML specs | `convert.sh` 後に install |
| Qwen Code | `.qwen/agents/` subagents | project-scoped |
| ZCode | `.zcode/agents/` agent files | `convert.sh` 後に install |
| QwenPaw | `.qwenpaw/skill_pool/` skills | `convert.sh` 後に install |
| Codex | `.toml` custom agents | `convert.sh` 後に install |
| CodeWhale | `SKILL.md` skill directories | `convert.sh` 後に install |
| Osaurus | `SKILL.md` | `convert.sh` 後に install |
| Hermes | lazy-router plugin | `convert.sh` 後に install |
| Mistral Vibe | `.toml` agents + prompt files | `convert.sh` 後に install |
| DeepSeek Harness | `.dsh/skills/` SKILL.md directories | `convert.sh` 後に install |
| Trae | `.trae/skills/` SKILL.md directories | `convert.sh` 後に install |
| MiniMax Code | `.minimax/skills/` SKILL.md directories | `convert.sh` 後に install |

変換 file が必要な tool では先に実行します:

```bash
./scripts/convert.sh
```

ツール別の注意:

- **Claude Code / GitHub Copilot**: native `.md` agent を直接 copy します。
- **Cursor / OpenCode / Aider / Windsurf / Qwen Code**: project-scoped です。導入したい project directory で install script を実行してください。
- **Aider**: `CONVENTIONS.md` は全 agent 本文ではなく compact な roster index です。必要な agent の全文は index に出る path を `/read-only <path>` で読み込んでください。
- **Antigravity / Gemini CLI / OpenClaw / Kimi Code / ZCode / QwenPaw / Codex / CodeWhale / Osaurus / Hermes / Mistral Vibe / DeepSeek Harness / Trae / MiniMax Code**: `integrations/` 配下の変換済み file が必要です。先に `./scripts/convert.sh` を実行してください。
- **Hermes**: 全 agent を事前に skill として読み込ませず、`agency-agents-router` plugin から必要な specialist だけを lazy load します。
- **OpenClaw**: identity、業務能力、概要を分けた multi-agent workspace として使いたい場合に向いています。
- **Qwen Code**: install 後に `/agents manage` を実行するか session を再起動すると、新しい subagent を認識しやすくなります。Qwen Code 0.25.1 以降が必要です（それ以前は code 例に `${…}` を含む agent を起動できません）。
- **ZCode**: 既定では user-wide install です。project-scoped にする場合は `ZCODE_AGENTS_DIR=.zcode/agents` を指定します。

install 先を標準 path から変えたい場合は、次の環境変数で上書きできます:

| Tool | 環境変数 | 既定 path |
| --- | --- | --- |
| Claude Code | `CLAUDE_AGENTS_DIR` | `~/.claude/agents` |
| GitHub Copilot | `GITHUB_AGENT_DIR`, `COPILOT_AGENT_DIR` | `~/.github/agents`, `~/.copilot/agents` |
| Antigravity | `ANTIGRAVITY_SKILLS_DIR` | `~/.gemini/config/skills` |
| Gemini CLI | `GEMINI_EXTENSION_DIR` | `~/.gemini/extensions/agency-agents` |
| OpenCode | `OPENCODE_AGENTS_DIR` | `.opencode/agents` |
| OpenClaw | `OPENCLAW_DIR` | `~/.openclaw/agency-agents` |
| Cursor | `CURSOR_RULES_DIR` | `.cursor/rules` |
| Qwen Code | `QWEN_AGENTS_DIR` | `.qwen/agents` |
| ZCode | `ZCODE_AGENTS_DIR` | `~/.zcode/agents` |
| QwenPaw | `QWENPAW_SKILL_POOL` | `~/.qwenpaw/skill_pool` |
| Kimi Code | `KIMI_AGENTS_DIR` | `~/.config/kimi/agents` |
| Codex | `CODEX_AGENTS_DIR` | `~/.codex/agents` |
| CodeWhale | `CODEWHALE_SKILLS_DIR` | `~/.codewhale/skills` |
| Osaurus | `OSAURUS_SKILLS_DIR` | `~/.osaurus/skills` |
| Hermes | `HERMES_PLUGIN_DIR` | `~/.hermes/plugins/agency-agents-router` |
| Mistral Vibe | `VIBE_HOME` | `~/.vibe` |
| DeepSeek Harness | `DSH_HOME`, `DSH_SKILLS_DIR` | `~/.dsh/skills` |
| Trae | `TRAE_SKILLS_DIR` | `~/.trae/skills`（`~/.trae-cn` のみある場合は `~/.trae-cn/skills`） |
| MiniMax Code | `MINIMAX_DATA_DIR`, `MAVIS_DATA_DIR` | `~/.minimax/skills` |

### installer の option

`./scripts/install.sh`（および `npx agency-agents-ja install`）で使える主な option です:

| Option | 用途 |
| --- | --- |
| `--tool <a,b>` | 指定した tool（カンマ区切り可）だけを install します。 |
| `--division <a,b>` | 指定した division の agent だけを install します。 |
| `--agent <id,id>` | 指定した agent（slug、表示名、file stem）だけを install します。 |
| `--agents-file <path>` | 1 行 1 agent の file から対象を読み込みます。空行と `#` comment は無視されます。 |
| `--path <dir>` | 選択した tool の install 先を上書きします。同じ filename を書く tool 同士は同じ `--path` を共有できません。 |
| `--link` | 対応 tool では copy の代わりに symlink を作ります。MiniMax Code は linked skill file を読み込まないため copy になります。 |
| `--list [tools\|teams\|agents]` | 対応 tool、division、agent の一覧を表示して終了します。 |
| `--dry-run` | file を書かずに install plan だけを表示します。 |
| `--no-interactive` | 対話 selector を飛ばします。script や CI ではこれを指定してください。 |
| `--parallel` / `--jobs N` | 複数 tool を並列実行し、出力を tool ごとにまとめて表示します（既定 jobs は CPU 数）。 |
| `--no-convert` | 生成済み integration file が無くても `convert.sh` を自動実行しません。 |
| `--help` | 全 usage を表示します。 |

`--tool` を指定しない場合、install 済み tool を検出して install します。terminal では `--no-interactive` を付けない限り対話 wizard が開きます。生成 file が必要な tool では、`--no-convert` を付けない限り `scripts/install.sh` が `scripts/convert.sh` を自動実行します。

### 再 install と user file の扱い

再 install 時は次のように動きます:

- 前回 installer が入れた file は、未変更なら更新されます。
- install 後に編集した file は **上書きせず保持** し、その旨を表示します。
- install record がない file（古い install など）は、更新前に `~/.local/state/agency-agents/backups/` へ backup され、backup path が表示されます。
- install record は tool ごとに `~/.local/state/agency-agents/records/<tool>/` へ保存されます。保持された file を installer 版に戻す場合は、自分の copy を退避するか backup から復元してから再実行してください。ある tool の record を全て reset する場合は、その record folder を削除して再 install します（既存 file は先に backup されます）。
- agent folder が symlink の場合は書き込まずに skip します。別 tool や user の folder へ symlink 経由で書き込まないためです。
- Hermes は例外で、`agency-agents-router` plugin folder を全体置換します。既存の Agency plugin と確認できない folder は置換を拒否します。
- Trae は `~/.trae/skills/`、`~/.trae` が無く `~/.trae-cn` だけがある場合は `~/.trae-cn/skills/` へ install します。project に入れる場合は `TRAE_SKILLS_DIR` または `--path` を使います。
- MiniMax Code は `${MINIMAX_DATA_DIR:-~/.minimax}/skills/` へ install します（`MAVIS_DATA_DIR` は fallback）。古い `~/.mavis` に data が残り `~/.minimax` が空の場合は installer が停止し、MiniMax Code desktop app を一度開くよう案内します。意図的に check を飛ばす場合だけ `--path` を使ってください。

### OpenClaw で使う

OpenClaw では各 agent を `SOUL.md`（identity）+ `AGENTS.md`（業務能力）+ `IDENTITY.md`（概要）に分割して使えます。

```bash
./scripts/convert.sh --tool openclaw
./scripts/install.sh --tool openclaw
openclaw gateway restart
```

### 方式 2: Agent file を直接指定

```text
engineering/engineering-japanese-requirements-engineer.md を使って、
この Backlog ticket の要件と受入条件を整理してください。
```

```text
security/security-appsec-engineer.md を使って、
この PR の認証認可と個人情報処理を review してください。
```

### 方式 3: superpowers-ja workflow-runner と使う

複数 role を順番に使う場合は、`superpowers-ja` の `workflow-runner` skill と `workflows/` を組み合わせます。

```text
superpowers-ja の workflow-runner を使って
agency-agents-ja/workflows/japanese-sier-requirements-review.yaml を実行してください。
ticket は PROJ-1234、spec は docs/spec.md です。
```

## 代表的な利用シーン

| シーン | 使う agent / workflow |
| --- | --- |
| SIer / 受託開発の要件整理 | `engineering/engineering-japanese-requirements-engineer.md`, `workflows/japanese-sier-requirements-review.yaml` |
| 検収 readiness | `project-management/project-management-acceptance-criteria-writer.md`, `testing/testing-evidence-collector-ja.md`, `workflows/acceptance-readiness-review.yaml` |
| Security review | `security/security-appsec-engineer.md`, `security/security-architect.md`, `security/security-threat-detection-engineer.md` |
| SaaS release | `project-management/project-management-japanese-release-manager.md`, `support/support-release-note-writer-ja.md`, `workflows/b2b-saas-release.yaml` |
| 日本市場 GTM | `marketing/marketing-japanese-product-marketing-manager.md`, `marketing/marketing-seminar-webinar-planner.md`, `workflows/japan-go-to-market-campaign.yaml` |
| 製造業 DX | `specialized/specialized-japanese-manufacturing-dx-consultant.md`, `specialized/specialized-factory-iot-planner.md`, `workflows/manufacturing-dx-assessment.yaml` |
| Vendor / cost review | `supply-chain/supply-chain-japanese-vendor-risk-manager.md`, `finance/finance-japanese-finops-analyst.md`, `workflows/vendor-cost-review.yaml` |
| 組込み / 電気設備の設計レビュー | `engineering/engineering-embedded-firmware-engineer.md`, `engineering/engineering-electrical-engineer.md` |
| 経営層・取締役会向けの技術戦略 | `company/company-chief-technology-officer.md`, `company/company-chief-executive-officer.md` |
| 旅行 / インバウンド企画 | `specialized/specialized-japan-travel-planner.md` |

## 方針

- 要件定義、基本設計、詳細設計、検収、保守運用まで扱う
- Backlog / Redmine / Jira、GitHub / GitLab / Bitbucket を前提にする
- 稟議、承認、議事録、エビデンス、個人情報、障害報告を軽視しない
- 丁寧なコミュニケーションと明確な判断基準を両立する
- 特定地域の platform 前提に寄せすぎず、日本の platform / 商習慣に合う agent を個別に設計する
- 上流と同じ path の agent は coverage と追従性を重視し、日本特化 agent は現場 workflow での使いやすさを重視する

## Coverage

- 日本特化 agent (⭐ `source: japan-original`): <!-- AUTOGEN:JAPAN -->129<!-- /AUTOGEN:JAPAN -->（日本の IT 開発、SIer、SaaS、EC、製造業 DX、公共 sector 向け）
- 上流由来 agent (`source: upstream`): <!-- AUTOGEN:UPSTREAM -->284<!-- /AUTOGEN:UPSTREAM -->（英文上流 `msitarzewski/agency-agents` の agent path に対応。baseline は [Stats](#stats) / [UPSTREAM-COVERAGE.md](UPSTREAM-COVERAGE.md) を参照。現在は `translation_status: adapted` ＝ 上流 role を日本市場向けに書き直し済み。`upstream_path:` で 1:1 対応関係を保持）
- 上流由来 agent の skeleton backlog: <!-- AUTOGEN:SKELETON -->0<!-- /AUTOGEN:SKELETON -->
- 合計: <!-- AUTOGEN:TOTAL -->413<!-- /AUTOGEN:TOTAL --> agents
- Workflow: <!-- AUTOGEN:WORKFLOWS -->29<!-- /AUTOGEN:WORKFLOWS -->

完全な一覧は [AGENT-LIST.md](AGENT-LIST.md) を参照してください（⭐ が日本特化 agent）。
翻訳進捗は [TRANSLATION-PROGRESS.md](TRANSLATION-PROGRESS.md)、上流 path coverage は [UPSTREAM-COVERAGE.md](UPSTREAM-COVERAGE.md) で確認できます。
`adapted` の品質基準は [docs/localization-review-checklist-ja.md](docs/localization-review-checklist-ja.md) を参照してください。
agent の応答を変更前後で比較する評価 fixture は [evals/README.md](evals/README.md) にあります。
設計背景と関連記事は [docs/sscodeai-articles.md](docs/sscodeai-articles.md) にまとめています。

## 代表 Agent

用途別に最初に試しやすい agent だけを抜粋しています。完全な一覧は [AGENT-LIST.md](AGENT-LIST.md) を参照してください。

| 領域 | Agent | 用途 |
| --- | --- | --- |
| 要件・検収 | `engineering/engineering-japanese-requirements-engineer.md` | 要件定義、受入条件、仕様確認 |
| SIer architecture | `engineering/engineering-japanese-sier-architect.md` | SIer / 受託開発向け architecture |
| Backend | `engineering/engineering-japanese-backend-architect.md` | API、DB、batch、監査ログ |
| Frontend / UI | `engineering/engineering-japanese-frontend-engineer.md` | 業務画面、管理画面、form、table |
| Security | `security/security-appsec-engineer.md` | threat modeling、secure code review、privacy risk |
| QA / evidence | `testing/testing-evidence-collector-ja.md` | テスト証跡、CI 結果、検収資料 |
| Project management | `project-management/project-management-japanese-pm.md` | WBS、課題、進捗、会議体 |
| Release | `project-management/project-management-japanese-release-manager.md` | release 判定、作業手順、切り戻し |
| Documentation | `engineering/engineering-japanese-technical-writer.md` | 設計書、API document、運用手順 |
| Product | `product/product-japanese-b2b-saas-planner.md` | B2B SaaS、契約、権限、CS |
| Legal / privacy | `legal/legal-japanese-privacy-compliance-reviewer.md` | 個人情報保護法、privacy review |
| Finance / cost | `finance/finance-japanese-finops-analyst.md` | cloud / SaaS cost、予算、配賦、削減施策 |
| Marketing / GTM | `marketing/marketing-japanese-product-marketing-manager.md` | positioning、message、launch、sales enablement |
| Sales / RFP | `sales/sales-japanese-rfp-response-writer.md` | RFP、提案書、見積前提 |
| Support / incident | `support/support-japanese-incident-report-writer.md` | 障害報告書、postmortem |
| Manufacturing DX | `specialized/specialized-japanese-manufacturing-dx-consultant.md` | 製造業 DX |
| Public sector | `specialized/japanese-public-sector-dx-consultant.md` | 自治体 DX、公共 sector |
| Vendor risk | `supply-chain/supply-chain-japanese-vendor-risk-manager.md` | vendor security、privacy、BCP、契約 risk |
| AI governance | `specialized/specialized-japanese-automation-governance-architect.md` | RPA、AI agent、automation governance |
| OSS localization | `engineering/engineering-japanese-oss-localization-engineer.md` | OSS docs / CLI message の自然な日本語化、upstream 追従 |
| 経営 / 技術戦略 | `company/company-chief-technology-officer.md` | CTO、技術戦略、投資判断 |
| 電気設備 | `engineering/engineering-electrical-engineer.md` | 受変電、低圧/直流給電、蓄電池、発電機 |
| 組込み | `engineering/engineering-embedded-firmware-engineer.md` | MCU、RTOS、通信、OTA、量産検査 |
| ServiceNow | `engineering/engineering-servicenow-developer-mentor.md` | Business Rule、GlideRecord、ACL、OOTB 切り分け |
| 旅行 / インバウンド | `specialized/specialized-japan-travel-planner.md` | 国内旅行・訪日 guest の行程、予約、季節、代替案 |
| Product DX | `product/product-dx-engineer.md` | SDK、quickstart、error message、onboarding |

## Agent 形式

```markdown
---
name: 日本語名
description: 呼び出す場面、専門性、成果物
emoji: 🧩
color: blue
source: japan-original    # または upstream
# upstream_path: <dir>/<base>.md         # source: upstream のときに必須
# upstream_name: Original English Name   # source: upstream のとき推奨
# translation_status: adapted            # adapted | translated | skeleton
---

# 日本語名

## 役割
## 想定シーン
## 必ず確認すること
## 作業手順
## 成果物
## 日本の現場での注意点
## 出力フォーマット
```

## 使い方

### 直接指定

AI coding tool に agent file を指定して読み込ませます。

```text
engineering/engineering-japanese-requirements-engineer.md を使って、この Backlog ticket の要件と受入条件を整理してください。
```

```text
testing/testing-evidence-collector-ja.md を使って、この PR の検証 evidence をまとめてください。
```

### superpowers-ja workflow-runner と使う

`superpowers-ja` の `workflow-runner` skill は YAML workflow を読み、複数 role を順番に実行できます。

例:

```text
superpowers-ja の workflow-runner を使って agency-agents-ja/workflows/japanese-sier-requirements-review.yaml を実行してください。
ticket は PROJ-1234、spec は docs/spec.md です。
```

workflow 内の `agents_dir` はこの repository root を基準にします。詳しい連携方法は [docs/superpowers-ja-integration.md](docs/superpowers-ja-integration.md) を参照してください。

### Workflow YAML

`workflows/` には `superpowers-ja` から直接使える machine-readable workflow を置いています。
`examples/` には主要 workflow の読みやすい例を置いています。

| Workflow | 用途 | Example |
| --- | --- | --- |
| `workflows/japanese-sier-requirements-review.yaml` | SIer / 受託開発の要件、設計、検収準備 | `examples/workflow-japanese-sier-requirements.md` |
| `workflows/acceptance-readiness-review.yaml` | 検収条件、QA 結果、証跡、未解決事項、顧客承認の受入 readiness | `examples/workflow-acceptance-readiness-review.md` |
| `workflows/ai-governance-rollout.yaml` | 社内 AI 利用 policy、prompt、automation governance、training | `examples/workflow-ai-governance-rollout.md` |
| `workflows/api-integration-delivery.yaml` | API 連携の要件、backend design、API test、document | `examples/workflow-api-integration-delivery.md` |
| `workflows/b2b-saas-release.yaml` | B2B SaaS release、QA、release note、CS | `examples/workflow-b2b-saas-release.md` |
| `workflows/b2b-lead-generation.yaml` | B2B lead generation、SEO、広告、webinar、営業 follow-up | `examples/workflow-b2b-lead-generation.md` |
| `workflows/business-ui-readiness-review.yaml` | 業務画面、管理画面、form / table、accessibility、design system、frontend 実装 readiness | `examples/workflow-business-ui-readiness-review.md` |
| `workflows/change-management-review.yaml` | 仕様変更、影響分析、承認、release 準備 | `examples/workflow-change-management-review.md` |
| `workflows/csv-data-migration-readiness.yaml` | CSV / Excel / Shift_JIS 取込、データ移行、DB 反映、検収 evidence | `examples/workflow-csv-data-migration-readiness.md` |
| `workflows/customer-health-review.yaml` | 顧客 health、support analytics、account strategy、risk | `examples/workflow-customer-health-review.md` |
| `workflows/enterprise-architecture-roadmap.yaml` | 全社 architecture、data governance、security、legacy modernization | `examples/workflow-enterprise-architecture-roadmap.md` |
| `workflows/incident-report.yaml` | 障害整理、security review、顧客向け報告 | `examples/workflow-incident-report.md` |
| `workflows/it-onboarding-offboarding.yaml` | 入退社、協力会社参画、権限、貸与品、研修、監査証跡の joiner / mover / leaver 管理 | `examples/workflow-it-onboarding-offboarding.md` |
| `workflows/japan-go-to-market-campaign.yaml` | 日本市場 GTM、導入事例、community、SNS、partner、広告 | `examples/workflow-japan-go-to-market-campaign.md` |
| `workflows/kintone-business-app.yaml` | kintone 業務 app 設計 | `examples/workflow-kintone-business-app.md` |
| `workflows/manufacturing-dx-assessment.yaml` | 製造業 DX / 工場 IoT assessment | `examples/workflow-manufacturing-dx-assessment.md` |
| `workflows/quality-governance-review.yaml` | 品質方針、QA gate、不具合傾向、検収 readiness | `examples/workflow-quality-governance-review.md` |
| `workflows/rfp-response.yaml` | RFP 回答、提案、SLA / 保守観点 | `examples/workflow-rfp-response.md` |
| `workflows/release-readiness-review.yaml` | release 判定、observability、privacy、検収 evidence | `examples/workflow-release-readiness-review.md` |
| `workflows/revenue-governance-review.yaml` | RevOps、data governance、監査、BCP | `examples/workflow-revenue-governance-review.md` |
| `workflows/saas-contract-privacy-billing-review.yaml` | SaaS / 業務委託契約、個人情報、インボイス、電子帳簿保存法の導入前 review | `examples/workflow-saas-contract-privacy-billing-review.md` |
| `workflows/service-delivery-review.yaml` | SLA、問い合わせ、障害、service review、CS action | `examples/workflow-service-delivery-review.md` |
| `workflows/technical-documentation-review.yaml` | 技術 document、knowledge base、引き継ぎ evidence | `examples/workflow-technical-documentation-review.md` |
| `workflows/vendor-cost-review.yaml` | vendor 調達、risk、FinOps、pricing、契約単位 | `examples/workflow-vendor-cost-review.md` |
| `workflows/collaboration-integration-review.yaml` | Chatwork / Slack / Microsoft Teams / LINE WORKS 連携の要件、security、実装、test、observability、rollout |  |
| `workflows/japan-market-entry-readiness.yaml` | 日本市場参入の調査、ローカライゼーション、価格、法務、セキュリティ、90 日計画 |  |
| `workflows/oss-localization-launch.yaml` | 上流 OSS project を日本市場向けに初回ローカライズして公開するための workflow。翻訳、用語集、positioning、license / 商標確認、公開 plan、Backlog / Redmine / Jira ticket、初週 KPI までを日本 IT 現場向けに整える | `examples/workflow-oss-localization-launch.md` |
| `workflows/oss-upstream-sync.yaml` | fork 後の OSS project を継続的に上流追従するための workflow。upstream release / commit の分類、fork 独自改修との衝突確認、翻訳追従、release note への反映、Backlog / Redmine / Jira ticket 化、四半期 sync 健全性 review までを日本 IT 現場向けに整える | `examples/workflow-oss-upstream-sync.md` |
| `workflows/software-supply-chain-review.yaml` | npm / PyPI / Maven などソフトウェア依存、OSS license、CVE、SBOM、provenance、委託先承認、incident readiness を日本 IT 現場向けに review | `examples/workflow-software-supply-chain-review.md` |

### Agent を探す

[AGENT-LIST.md](AGENT-LIST.md) から用途に近い agent を探してください。一覧は `scripts/generate-agent-list.js` で自動生成します。

## 上流との関係

- <!-- AUTOGEN:UPSTREAM -->284<!-- /AUTOGEN:UPSTREAM --> 個の `source: upstream` agent は、上流 [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) (MIT) の各 agent path に 1:1 で対応します。現在は `translation_status: adapted`（直訳ではなく、日本市場向けに役割を書き直し済み）。frontmatter の `upstream_path:` で 1:1 対応関係を保持
- <!-- AUTOGEN:JAPAN -->129<!-- /AUTOGEN:JAPAN --> 個の `source: japan-original` agent は、上流に対応する agent がない、日本市場向けに独自設計した agent です（AGENT-LIST.md で ⭐ で識別）
- 一部の日本特化 agent は、中国語コミュニティ版 [jnMetaCode/agency-agents-zh](https://github.com/jnMetaCode/agency-agents-zh) の agent coverage や実務領域の切り口を参考にし、日本の業務、platform、法規制、商習慣に合わせて再設計・本土化しています。英文上流と中国語コミュニティ版の maintainers / contributors に感謝します
- 上流の framework 文書（[`strategy/`](strategy/)）と tool integration 文書・生成物（[`integrations/`](integrations/)）は現状そのまま英語で保持しています。これらは source agent ではないため `source:` frontmatter を持ちません。`scripts/validate.sh` では package / runbook roster の整合性だけを確認し、agent frontmatter や localization quality の対象にはしていません。日本語化は roadmap 上の項目です
- 上流 `main` への追従と本翻訳の方針は [ROADMAP.md](ROADMAP.md) を参照してください

### Frontmatter schema

| Field | 必須 | 内容 |
| --- | --- | --- |
| `name` | yes | 表示名（日本語） |
| `description` | yes | 1 行概要 |
| `emoji` / `color` | yes | 表示用 |
| `source` | yes | `japan-original` か `upstream` |
| `upstream_path` | `source: upstream` のとき必須 | 上流 [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents) 内の対応 file path |
| `upstream_name` | optional | 上流 agent の英語名。日本市場向けに `name` が乖離した場合に保持（例：上流 `Douyin Strategist` → ja `TikTok Japan 戦略家`） |
| `translation_status` | `source: upstream` のとき必須 | `adapted`（上流 role を日本市場向けに書き直し済み。本 repo の標準）／`translated`（上流 prompt の直訳）／`skeleton`（未着手の placeholder）。`japan-original` には付けない |

翻訳進捗の確認:

```bash
AGENT_DIRS=(
  academic company engineering project-management testing product marketing paid-media
  finance game-development gis healthcare hr design legal sales security
  spatial-computing support supply-chain research specialized
)

grep -rl '^translation_status: adapted'    "${AGENT_DIRS[@]}" | wc -l  # 適応済み (日本市場向けに書き直し)
grep -rl '^translation_status: translated' "${AGENT_DIRS[@]}" | wc -l  # 直訳
grep -rl '^translation_status: skeleton'   "${AGENT_DIRS[@]}" | wc -l  # 未着手 placeholder
```

## メンテナンス

```bash
npm run generate
npm run generate:translation-progress
npm run check:upstream-coverage
npm run validate:workflows
npm run validate
```

CI では `scripts/validate.sh` を実行し、frontmatter（`name`、`description`、`emoji`、`color`、`source`、`source: upstream` のときは `upstream_path` と `translation_status` も必須）、命名、禁止語、`AGENT-LIST.md` / `TRANSLATION-PROGRESS.md` / `UPSTREAM-COVERAGE.md` の同期、workflow の role path と依存関係を確認します。
README と `docs/superpowers-ja-integration.md` の workflow table は `scripts/generate-workflow-table.js` で同期します。
`examples/workflow-*.md` に YAML block を置く場合は、同名 workflow と内容が同期していることも確認します。

## Roadmap

agent の設計方針と追加予定は [ROADMAP.md](ROADMAP.md) に記録します。

## License

MIT
