#!/usr/bin/env bash
# PostToolUse(Edit|Write): format the edited file and run the unit/ui tests related to it.
# Exit 2 feeds failures back to Claude.
set -uo pipefail
file=$(jq -r '.tool_input.file_path // empty')
[[ -z "$file" || ! -f "$file" ]] && exit 0
cd "$CLAUDE_PROJECT_DIR" || exit 0

case "$file" in
  *.ts|*.tsx|*.json|*.css) pnpm exec biome check --write --no-errors-on-unmatched "$file" >/dev/null 2>&1 ;;
esac

case "$file" in
  */src/*.int.test.ts) exit 0 ;; # Testcontainers: too slow for every edit
  */src/*.ts|*/src/*.tsx)
    if ! out=$(pnpm exec vitest related "$file" --run --project unit --project ui --passWithNoTests 2>&1); then
      echo "$out" | tail -40 >&2
      exit 2
    fi
    ;;
esac
exit 0
