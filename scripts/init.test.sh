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

[[ ! -d 'src/app/[locale]/(admin)' && ! -d src/features/admin && ! -d src/shared/ds && ! -d e2e/admin ]] || fail "admin left behind without --admin"
[[ ! -e messages/en/admin.json ]] || fail "admin messages left behind"
grep -qE '"admin"|/admin"' src/i18n/request.ts src/proxy.ts && fail "admin references left"
grep -qE '@tanstack/react-table|@radix-ui/react-dialog"' package.json && fail "admin dependencies left"

# With admin: files stay and the e-mail goes to .env.local only.
mkdir "$tmp/adm"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/adm" -xf -
(cd "$tmp/adm" && STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-y --no-install --admin=dono@example.com >/dev/null)
[[ -d "$tmp/adm/src/features/admin" && -d "$tmp/adm/src/shared/ds" ]] || fail "admin removed despite --admin"
grep -q '^ADMIN_EMAILS=dono@example.com$' "$tmp/adm/.env.local" || fail "admin e-mail"
grep -q 'ADMIN_EMAILS=dono' "$tmp/adm/.env.example" && fail "e-mail leaked into .env.example"
grep -q 'admin:start' "$tmp/adm/CLAUDE.md" && fail "admin markers left"

# Bad input is refused.
cp -r "$root/scripts" "$tmp/s2" && cd "$tmp" && mkdir b && cd b && cp -r "$tmp/s2" scripts && echo '{"name": "starter"}' >package.json
./scripts/init.sh 'Bad_Slug' --no-install 2>/dev/null && fail "bad slug accepted"
./scripts/init.sh ok-slug 'x"y' --no-install 2>/dev/null && fail "bad name accepted"
./scripts/init.sh ok-slug --no-install --admin='a@b.co;rm' 2>/dev/null && fail "bad admin e-mail accepted"
echo "init.test: ok"
