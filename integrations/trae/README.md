# Trae Integration

Installs the full agency-agents-ja roster as [Trae](https://www.trae.ai) skills.
Each agent is prefixed with `agency-` to avoid conflicts with your own skills.

## Install

```bash
./scripts/install.sh --tool trae
```

This copies files from `integrations/trae/` to `~/.trae/skills/` (user-wide).
Trae CN keeps its user skills in `~/.trae-cn/skills/`; the installer uses that
directory when `~/.trae-cn` exists and `~/.trae` does not.

For project-scoped skills, run the installer from your project root, using the
full path to your copy of this repo:

```bash
TRAE_SKILLS_DIR=.trae/skills /path/to/agency-agents-ja/scripts/install.sh --tool trae
```

Trae loads project skills only from folders you trust. If they don't appear,
check that the project isn't open in Restricted Mode. In an untrusted project,
these copies also hide your user-wide skills with the same names.

`TRAE_SKILLS_DIR` overrides the default destination, and `--path` overrides both.

To install fewer skills, choose divisions:

```bash
./scripts/install.sh --tool trae --division engineering
```

This doesn't remove skills you've already installed.

## Use a Skill

Trae loads skills from the directories below. In chat, type `/` and pick one:

```
/agency-engineering-frontend-developer Review this component.
```

Available slugs follow the pattern `agency-<agent-file-slug>`, e.g.:
- `agency-engineering-frontend-developer`
- `agency-engineering-backend-architect`
- `agency-specialized-reality-checker`
- `agency-marketing-growth-hacker`

## Regenerate

After modifying agents, regenerate the skill files:

```bash
./scripts/convert.sh --tool trae
```

## File Format

Each skill is a directory holding a `SKILL.md` file with the standard
Agent-Skills frontmatter (`name` and `description`) and the agent persona as
the body:

```markdown
---
name: 'agency-engineering-frontend-developer'
description: 'React/Vue/Angular、UI 実装、performance 改善を担当する日本向け frontend developer'
---
...agent body...
```

This is byte-identical to the Antigravity, Osaurus and DeepSeek Harness skill
output (`skill-md` format).

## Skill Directories Read by Trae

| Scope | Trae | Trae CN |
|---|---|---|
| project | `<project>/.trae/skills` | `<project>/.trae/skills` |
| user | `~/.trae/skills` | `~/.trae-cn/skills` |
