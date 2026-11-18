#!/usr/bin/env bash
# Self-check for init.sh: runs it on a throwaway copy and asserts the result.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fail() { echo "FAIL: $*" >&2; exit 1; }

mkdir "$tmp/app"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/app" -xf -
cd "$tmp/app"
echo "taken 1" >"$tmp/ports" # force k=2

STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-x "Loja X" --no-install >/dev/null

leftover=$(grep -rnIi --exclude=pnpm-lock.yaml 'starter' . | grep -v 'starter/ports' || true)
[[ -z "$leftover" ]] || fail "starter left behind:\n$leftover"
grep -q '"name": "loja-x"' package.json || fail "package name"
grep -q 'next dev -p 3210' package.json || fail "dev port"
grep -q -- '--port 3220' package.json || fail "email preview port"
grep -q 'const PORT = 3210' playwright.config.ts || fail "playwright port"
grep -q '"5640:5432"' docker-compose.yml || fail "pg host port"
grep -q '"1225:1025"' docker-compose.yml || fail "smtp host port (container side kept)"
grep -q 'http://s3:9000' docker-compose.yml || fail "s3 container port must stay"
grep -q 'http://localhost:3210' docker-compose.yml || fail "bucket CORS origin"
grep -q 'localhost:5640/loja-x' .env.example || fail "DATABASE_URL"
grep -q '^NEXT_PUBLIC_APP_NAME="Loja X"$' .env.example || fail "quoted app name"
grep -q '"appName": "Loja X"' messages/pt-BR/common.json || fail "appName"
grep -q 'utm_source=loja-x' src/shared/components/site-footer.tsx || fail "utm source"
grep -qE '^BETTER_AUTH_SECRET=.{40,}$' .env.local || fail "secret"
grep -q 'template:start' README.md && fail "template section kept in README"
[[ ! -e scripts/init.sh && ! -e scripts/init.test.sh ]] || fail "init scripts not removed"
grep -q '^loja-x 2$' "$tmp/ports" || fail "registry"
(set -a && . ./.env.local) || fail ".env.local is not shell-sourceable"

# Bad input is refused.
cp -r "$root/scripts" "$tmp/s2" && cd "$tmp" && mkdir b && cd b && cp -r "$tmp/s2" scripts && echo '{"name": "starter"}' >package.json
./scripts/init.sh 'Bad_Slug' --no-install 2>/dev/null && fail "bad slug accepted"
./scripts/init.sh ok-slug 'x"y' --no-install 2>/dev/null && fail "bad name accepted"
echo "init.test: ok"
