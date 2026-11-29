#!/usr/bin/env bash
# check-upstream-content.js and check-adapted-quality.js: --help exits 0 and
# prints usage; an unknown option exits non-zero with usage on stderr. Also
# exercise the --report and --write-backlog modes that the behavior fixtures in
# test-maintenance-scripts.js do not call directly.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/agency-maintenance-cli.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }

for script in check-upstream-content.js check-adapted-quality.js; do
  status=0
  node "$SCRIPT_DIR/$script" --no-such-flag > "$tmp/out" 2> "$tmp/err" || status=$?
  [[ "$status" -ne 0 ]] || fail "$script --no-such-flag exited 0"
  grep -q 'Unknown option: --no-such-flag' "$tmp/err" || fail "$script did not name the unknown option on stderr"
  grep -q 'Usage:' "$tmp/err" || fail "$script did not print usage on stderr"
  [[ ! -s "$tmp/out" ]] || fail "$script wrote to stdout for an unknown option"

  node "$SCRIPT_DIR/$script" --help > "$tmp/help" 2>&1 || fail "$script --help exited non-zero"
  grep -q 'Usage:' "$tmp/help" || fail "$script --help printed no usage"
done

depth="$tmp/depth"
mkdir -p "$depth/scripts" "$depth/engineering"
cat > "$depth/engineering/thin-agent.md" <<'EOF'
---
name: テスト thin
description: CLI fixture。
emoji: 🧪
color: blue
source: upstream
upstream_path: engineering/thin-agent.md
upstream_name: Thin Agent
translation_status: adapted
---

# テスト thin

## 役割

テスト用です。

## Adapted 実務基準

- テスト基準を確認してください。
EOF

node "$SCRIPT_DIR/check-adapted-quality.js" --root "$depth" --report > "$tmp/depth-report"
grep -q 'Thin adapted agents: 1' "$tmp/depth-report" || fail "adapted-depth --report did not find the thin agent"
grep -q 'engineering/thin-agent.md' "$tmp/depth-report" || fail "adapted-depth --report omitted the path"

node "$SCRIPT_DIR/check-adapted-quality.js" --root "$depth" --write-backlog > "$tmp/depth-write"
grep -q 'engineering/thin-agent.md' "$depth/scripts/adapted-depth-backlog.txt" \
  || fail "adapted-depth --write-backlog did not record the path"
node "$SCRIPT_DIR/check-adapted-quality.js" --root "$depth" > "$tmp/depth-check"
grep -q 'backlogged thin agent' "$tmp/depth-check" || fail "adapted-depth check did not accept the generated backlog"

content="$tmp/content"
mkdir -p "$content/engineering"
git -C "$content" init -q
git -C "$content" config user.email test@example.com
git -C "$content" config user.name Test
git -C "$content" config commit.gpgsign false
printf '# Upstream v1\n' > "$content/upstream-test.md"
cat > "$content/engineering/adapted.md" <<'EOF'
---
name: テスト adapted
description: CLI fixture。
emoji: 🧪
color: blue
source: upstream
upstream_path: upstream-test.md
upstream_name: Upstream Test
translation_status: adapted
---

# テスト adapted
EOF
git -C "$content" add .
git -C "$content" commit -qm v1
blob="$(git -C "$content" rev-parse HEAD:upstream-test.md)"
cat > "$content/upstream-content-lock.json" <<EOF
{
  "baseline": "fixture",
  "reviewed": {},
  "pending": {
    "upstream-test.md": "$blob"
  }
}
EOF

node "$SCRIPT_DIR/check-upstream-content.js" --root "$content" --ref HEAD --report > "$tmp/content-report"
grep -q 'Pending upstream content review: 1' "$tmp/content-report" \
  || fail "upstream-content --report did not find the pending path"
grep -q 'upstream-test.md' "$tmp/content-report" || fail "upstream-content --report omitted the path"

echo "PASS: maintenance CLI --help/unknown options and report modes behave"
