# Upstream Content Sync

Upstream parity has two layers, and they fail in different ways.

| Layer | Check | What it proves |
| --- | --- | --- |
| Path parity | `npm run check:upstream-parity` | Every upstream agent path has a local `source: upstream` agent. |
| Body parity | `npm run check:upstream-content` | Every local adaptation was reviewed against the upstream blob it records. |

Path parity passing does not mean the Japanese body is current. An upstream
content fix can change a role's rules, examples, or safety guidance while the
path stays identical. This repository used to rely on a "verbatim overlap"
comparison to decide whether to port a fix, but adapted agents are rewrites:
verbatim overlap is almost always zero, so that test never fired.

`upstream-content-lock.json` closes the gap.

## Lock file

```json
{
  "baseline": "8ae6164602c95ca78828b148b9052460ee426885",
  "reviewed": {
    "testing/testing-api-tester.md": "<upstream blob SHA>"
  },
  "pending": {
    "engineering/engineering-data-engineer.md": "<upstream blob SHA>"
  }
}
```

- `reviewed` - the adaptation has been checked against this upstream blob. If
  upstream changes the blob, CI fails until the path is reviewed again.
- `pending` - the legacy review queue created when the lock was introduced. The
  recorded blob is the one observed at bootstrap time. A *new* upstream change
  to a pending path also fails CI, so pending is not a permanent exemption.
- `baseline` - the upstream commit used when the lock was last written. It is
  informational; the per-path blob is what the check enforces.

The lock is keyed by `upstream_path`, not by the local filename, so a local
rename does not silently detach an adaptation from its upstream source.

## Commands

```bash
# CI / local check (needs an upstream ref)
npm run check:upstream-content

# Lock completeness only; no network, no upstream ref
npm run check:upstream-content:local

# Print the pending review queue, newest upstream change first
npm run report:upstream-content

# After reviewing an item, record the current upstream blob
npm run accept:upstream-content -- testing/testing-api-tester.md

# Add a newly created adapted agent at the current upstream blob
npm run write:upstream-content
```

`--accept-all` exists for a full review sweep. Prefer accepting one path at a
time so the commit history shows what was reviewed.

## Reviewing a pending item

```bash
git diff upstream/main~1 upstream/main -- testing/testing-api-tester.md
```

1. Read the upstream body change and decide whether the Japanese adaptation
   needs a rule, a warning, or an example.
2. Update the local agent if needed.
3. Run `npm run accept:upstream-content -- <upstream_path>`.
4. Commit the agent and the lock together, and note the decision in
   `CHANGELOG.md` when the change is user-visible.

When upstream changes a role in a way that does not apply to the Japanese
adaptation, still run `--accept`. The reviewed blob means "someone looked at
this revision and decided", which is the state the check is trying to capture.

## Bootstrapping

`node scripts/check-upstream-content.js --bootstrap` rebuilds the lock from git
history. For each local agent it finds the upstream blob as of the local file's
last commit; if that blob equals the current upstream blob the path is
`reviewed`, otherwise it is `pending`.

This needs full upstream history, so it is a maintainer tool, not a CI step.
The classification is a heuristic: a local formatting commit after the
adaptation can move the "last commit" date and hide older drift. Treat the
initial pending list as a starting queue, not as proof that the other paths are
current.

## Adapted depth ratchet

`scripts/check-adapted-quality.js` also enforces a minimum depth for adapted
agents:

- `## 作業手順` must exist.
- The file must be at least 56 lines.

Legacy agents that do not meet the bar are listed in
`scripts/adapted-depth-backlog.txt`. This is a ratchet:

- A new thin adapted agent fails CI unless it is added to the backlog (which a
  reviewer should reject for a new file).
- An entry that no longer needs the exemption fails CI so it is removed.

```bash
npm run report:adapted-depth        # list thin agents, oldest backlog first
npm run write:adapted-depth-backlog # rewrite the backlog after a review
```

The backlog is a work queue, not a quality label. When you deepen an agent,
remove its line from the backlog in the same commit.
