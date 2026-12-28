# Cursor Integration

Converts the full agency-agents-ja roster into Cursor `.mdc` rule files.
Rules are **project-scoped** — install them from your project root.

## Install

```bash
# Run from your project root
cd /your/project
/path/to/agency-agents-ja/scripts/install.sh --tool cursor
```

This creates `.cursor/rules/<agent-slug>.mdc` files in your project.
Agent slugs use the source file name, for example `engineering-frontend-developer`.

## Finding and Activating Rules

Installed rules default to `alwaysApply: false`, so they do not all activate
automatically. After installing:

1. Open **Cursor Settings** (`Cmd+,` / `Ctrl+,`) → **Rules** → **Project Rules**.
2. All installed agent rules are listed there.
3. Enable only the agents you need. Enabling the full roster at once adds a
   large amount of context and dilutes automatic rule selection.

You can also reference an agent rule explicitly in a prompt:

```
@engineering-frontend-developer Review this React component for performance issues.
```

Use a slash command variant if your Cursor version exposes rules as slash items,
or refer to the agent by name in the prompt.

To make one rule always-on, edit its frontmatter:

```yaml
---
description: Expert frontend developer...
globs: "**/*.tsx,**/*.ts"
alwaysApply: true
---
```

Prefer this for a small number of high-frequency rules (for example a code
review standard or a Git workflow rule), not for every agent.

## Why not enable all rules?

Each rule carries a `description`, which is the text the model sees when it
decides whether to pull the rule in. With hundreds of installed rules, the
descriptions compete with each other and with the user's own rules. A model may
miss the right rule, or a host may truncate the rule list. Selective
installation is more reliable:

- keep only the 10–20 rules for the roles your project actually uses, or
- install by division with `./scripts/install.sh --tool cursor --division engineering`, or
- reference the rule explicitly in the prompt.

## Troubleshooting

If the rules are not visible in Cursor:

- Confirm `.cursor/rules/` is in the **project root**, not a global directory.
- Files must have the `.mdc` extension, not `.md`.
- Reopen the project or restart Cursor.
- Check that the rule is enabled in **Settings → Rules → Project Rules**.

## Regenerate

```bash
./scripts/convert.sh --tool cursor
```
