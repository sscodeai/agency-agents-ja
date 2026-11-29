# Contributing

Thanks for improving `agency-agents-ja`.

## Agent Types

Use `source: japan-original` for agents independently designed for Japanese IT delivery, SIer, SaaS, EC, manufacturing DX, public sector, compliance, or operations workflows.

Use `source: upstream` for agents that correspond to an upstream file in [msitarzewski/agency-agents](https://github.com/msitarzewski/agency-agents). These agents must keep `upstream_path` and `translation_status`.

## Frontmatter

Every agent must include:

```yaml
---
name: 日本語名
description: 呼び出す場面、専門性、成果物
emoji: 🧩
color: blue
source: japan-original
---
```

`color` may be a `#RRGGBB` value or a name supported by `resolve_opencode_color()` in `scripts/convert.sh`.
`scripts/lint-agents.sh` reads that converter map and rejects unknown names, because OpenCode otherwise falls back to grey silently.
Add new color names to the converter map in the same PR that introduces them.

Upstream-aligned agents must include:

```yaml
source: upstream
upstream_path: engineering/example-agent.md
upstream_name: Example Agent
translation_status: skeleton
```

`translation_status` values:

- `skeleton`: Japan-context wrapper exists, but the upstream prompt is not fully translated yet.
- `translated`: Upstream prompt has been fully translated while preserving the upstream intent.
- `adapted`: Upstream prompt was translated, then intentionally adapted for the Japanese market.

Do not put temporary status text such as `[upstream]` in `name`; use frontmatter instead.

## Agent Body

Prefer this structure:

```markdown
# 日本語名

## 役割
## 想定シーン
## 必ず確認すること
## 作業手順
## 成果物
## 日本の現場での注意点
## 出力フォーマット
```

Japan-original agents should be concrete enough to use in real delivery work. Include expected inputs, risks, evidence, decision criteria, and output format.

Upstream-aligned agents should preserve the upstream role concept while making Japanese terminology, workflows, compliance, approval, and operations assumptions explicit.

## Content Boundaries

PRs may be closed or asked to revise if they cross these boundaries:

### 1. Do not bind an agent to a specific employer or company brand

Agents should describe a role, practice, and operating method. They should not read like an employee profile for one company.

Avoid:

```markdown
You are an XX engineer at ExampleCorp, a global leader in XX solutions...
- Role: XX engineer, belonging to ExampleCorp
```

Prefer:

```markdown
You are an XX engineer with practical experience across multiple XX projects...
- Role: XX engineer focused on methods and delivery for XX
```

References to products, platforms, devices, standards, or protocols are fine when they are needed domain context, for example kintone, LINE WORKS, AWS, ISO 27001, or a named device family. The issue is promotional identity or brand placement, not technical specificity.

### 2. Do not embed third-party tool API or plugin instructions inside agent prompts

Agent prompts should work across LLMs and tool environments. Do not add tool-specific API names, plugin usage, command recipes, tracking links, or external promotion inside an agent body.

Avoid:

```markdown
### Example Tool Integration
If the xxx-plugin is installed, call `tool_explore`, then `tool_read`...
```

Tool-specific guidance belongs in `integrations/`, examples, or a separate user guide when it is maintained as part of this repository. Agent bodies should stay focused on the specialist role.

### 3. Do not use docs or localization PRs for soft promotion

A PR labeled as documentation, translation, or small cleanup should not introduce sponsor links, SEO anchor text, vendor copy, or unrelated product mentions. Review is based on the substance of the change, not only the PR title.

## Workflows

Workflow YAML files live in `workflows/`. Example files live in `examples/` and must contain a YAML block synchronized with the workflow file.

Run:

```bash
npm run generate
npm run validate
```

`npm run generate` updates:

- `AGENT-LIST.md`
- `TRANSLATION-PROGRESS.md`
- `UPSTREAM-COVERAGE.md`
- workflow tables in `README.md` and `docs/superpowers-ja-integration.md`

`npm run validate` checks frontmatter, generated files, workflow role references, example synchronization, evaluation fixtures, and non-Japan localization drift.

## Published counts

The catalog size appears in generated blocks, in hand-written prose, and in the
GitHub repository description. Generated blocks look after themselves, but the
other two have drifted before: the description and three docs kept advertising
`323 agents / 114 japan-original` after the catalog had reached `404 / 125`, and <!-- allow-stale-count: documents the historical drift -->
no check noticed because every generated block was still correct.

Two guards close that gap:

```bash
npm run check:agent-counts    # retired counts in tracked markdown (runs in npm run validate)
npm run check:repo-metadata   # the GitHub description, which lives outside git
```

`check:repo-metadata` only compares numbers, never wording, so the description
can be rewritten freely as long as any count it quotes is current. It skips
itself when the API is unreachable; `--strict` (used by the scheduled
`Repo Metadata` workflow) turns that into a failure, and `--fix` updates the
description locally with a token that can administer the repository.

`CHANGELOG.md` is exempt on purpose: it records what was true at release time.
If a line legitimately needs a retired number, opt out inline:

```markdown
Migrated from 323 agents. <!-- allow-stale-count: predates the v0.4 catalog -->
```

## Evaluation Fixtures

`evals/` holds behaviour fixtures: a user prompt, the pass conditions an agent
answer must satisfy, and the critical failures that fail the case outright. They
exist to compare an agent's answers before and after a change, and to catch
claims the agent should refuse to make (fabricated benchmarks, guaranteed
rankings, invented regulation).

Add a fixture as `evals/<division>/<agent-slug>-v<version>.md`. Write the target
agent path in backticks (for example `` `marketing/marketing-seo-specialist.md` ``),
include a `## Purpose`, at least three `## Case` sections with `**User:**` and
`**Pass conditions:**`, and a `## Scoring` section. Do not add frontmatter:
fixtures are not agents and must not be counted as source agents.

```bash
npm run check:evals
```

`npm run validate` runs the same check, so a broken fixture reference fails CI.

## Tooling Changes

When changing `scripts/convert.sh`, `scripts/install.sh`, `tools.json`, or files
under `integrations/`, also run:

```bash
bash scripts/test-install.sh
bash scripts/test-convert-outputs.sh
```

`scripts/test-install.sh` installs into temporary sandboxes only. It checks
destination paths, `CLAUDE_CONFIG_DIR`, `--path`, `--agent`, and dry-run behavior
without touching your real `$HOME`.

`scripts/test-convert-outputs.sh` regenerates every integration into a temporary
directory, parses YAML/JSON outputs, checks generated counts, and compares
descriptions back to the source agent frontmatter. If the converter output
changes intentionally, refresh the manifest:

```bash
bash scripts/test-convert-outputs.sh --update
```

Commit the updated `scripts/convert-outputs.sha256` with the converter change so
reviewers can see which tool outputs changed.

## Upstream content sync and adapted depth

Path parity is not body parity. When you add or review an adapted agent, keep
`upstream-content-lock.json` in sync so a later upstream body change fails CI
instead of silently leaving the Japanese version stale.

```bash
npm run report:upstream-content
npm run accept:upstream-content -- <upstream_path>
npm run check:upstream-content
```

Adapted agents also need `## 作業手順` and at least 56 lines. Legacy thin agents
are tracked in `scripts/adapted-depth-backlog.txt`; new thin agents fail CI.
Deepen an agent and remove its backlog line in the same commit. See
[docs/upstream-content-sync.md](docs/upstream-content-sync.md) for the review
workflow and the bootstrap caveat.

## Release

`v*` tag pushes publish the package to npm through
`.github/workflows/release.yml` using npm Trusted Publishing (OIDC). There is no
stored `NPM_TOKEN`.

One-time setup on npmjs.com: add a trusted publisher for `agency-agents-ja` with
organization / user `sscodeai`, repository `agency-agents-ja`, workflow filename
`release.yml`.

To cut a release:

```bash
npm version patch          # or minor / major; updates package.json and tags
git push origin main --follow-tags
```

The workflow re-runs `scripts/lint-agents.sh` and `scripts/validate.sh`, then
`npm publish --access public`. `prepublishOnly` runs the full `prepack` chain
(`generate`, generated integration checks, `validate`) before the tarball is
built, so a release cannot publish stale catalogs. Provenance is attached
automatically.


