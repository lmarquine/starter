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
echo "taken 1" >"$tmp/ports" # skip k=1

STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-x "Loja X" --no-install --no-admin </dev/null >/dev/null

k=$(awk '$1=="loja-x" {print $2}' "$tmp/ports")
[[ "$k" =~ ^[0-9]+$ && "$k" -ge 2 ]] || fail "registry offset"
app_port=$((3010 + k * 100))
email_port=$((3020 + k * 100))
pg_port=$((5440 + k * 100))
smtp_port=$((1025 + k * 100))

leftover=$(grep -rnIi --exclude=pnpm-lock.yaml 'starter' . | grep -v 'starter/ports' || true)
[[ -z "$leftover" ]] || fail "starter left behind:\n$leftover"
grep -q '"name": "loja-x"' package.json || fail "package name"
grep -q "next dev -p ${app_port}" package.json || fail "dev port"
grep -q -- "--port ${email_port}" package.json || fail "email preview port"
grep -q "const PORT = ${app_port}" playwright.config.ts || fail "playwright port"
grep -q "\"${pg_port}:5432\"" docker-compose.yml || fail "pg host port"
grep -q "\"${smtp_port}:1025\"" docker-compose.yml || fail "smtp host port (container side kept)"
grep -q 'http://s3:9000' docker-compose.yml || fail "s3 container port must stay"
grep -q "http://localhost:${app_port}" docker-compose.yml || fail "bucket CORS origin"
grep -q "localhost:${pg_port}/loja-x" .env.example || fail "DATABASE_URL"
grep -q '^NEXT_PUBLIC_APP_NAME="Loja X"$' .env.example || fail "quoted app name"
grep -q '"appName": "Loja X"' messages/pt-BR/common.json || fail "appName"
grep -q 'utm_source=loja-x' src/shared/components/site-footer.tsx || fail "utm source"
grep -qE '^BETTER_AUTH_SECRET=.{40,}$' .env.local || fail "secret"
grep -q 'template:start' README.md && fail "template section kept in README"
[[ ! -e scripts/init.sh && ! -e scripts/init.test.sh ]] || fail "init scripts not removed"
grep -q "^loja-x ${k}$" "$tmp/ports" || fail "registry"
(set -a && . ./.env.local) || fail ".env.local is not shell-sourceable"

[[ ! -d 'src/app/[locale]/(admin)' && ! -d src/features/admin && ! -d src/shared/ds && ! -d e2e/admin ]] || fail "admin left behind without --admin"
[[ ! -e messages/en/admin.json ]] || fail "admin messages left behind"
grep -qE '"admin"|/admin"' src/i18n/request.ts src/proxy.ts && fail "admin references left"
grep -q '!src/shared/ds' biome.json && fail "biome still ignores src/shared/ds"
grep -q 'docs/admin' docs/decisions.md && fail "decisions.md still points to docs/admin"
grep -qE 'admin:(start|end)' CLAUDE.md docs/decisions.md src/i18n/request.ts src/proxy.ts && fail "admin markers left without --admin"
grep -qE '@tanstack/react-table|@radix-ui/react-dialog"' package.json && fail "admin dependencies left"

# With admin: files stay and the e-mail goes to .env.local only.
mkdir "$tmp/adm"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/adm" -xf -
(cd "$tmp/adm" && STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-y --no-install --admin=dono@example.com >/dev/null)
[[ -d "$tmp/adm/src/features/admin" && -d "$tmp/adm/src/shared/ds" ]] || fail "admin removed despite --admin"
grep -q '^ADMIN_EMAILS=dono@example.com$' "$tmp/adm/.env.local" || fail "admin e-mail"
grep -q 'ADMIN_EMAILS=dono' "$tmp/adm/.env.example" && fail "e-mail leaked into .env.example"
grep -qE 'admin:(start|end)' "$tmp/adm/CLAUDE.md" "$tmp/adm/docs/decisions.md" "$tmp/adm/src/i18n/request.ts" "$tmp/adm/src/proxy.ts" && fail "admin markers left"
grep -q '"admin"' "$tmp/adm/src/i18n/request.ts" || fail "admin namespace removed despite --admin"
grep -q '"/admin"' "$tmp/adm/src/proxy.ts" || fail "admin route removed despite --admin"
grep -q 'docs/admin' "$tmp/adm/docs/decisions.md" || fail "admin decisions removed despite --admin"

# Marker-based removal must survive reordering the admin entries.
mkdir "$tmp/re"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/re" -xf -
perl -0pi -e 's/  "common",\n  "auth",\n  "account",\n  "billing",\n  "legal",\n  \/\/ admin:start\n  "admin",\n  \/\/ admin:end/  \/\/ admin:start\n  "admin",\n  \/\/ admin:end\n  "common",\n  "auth",\n  "account",\n  "billing",\n  "legal",/' \
  "$tmp/re/src/i18n/request.ts"
perl -0pi -e 's/  "\/account",\n  "\/billing",\n  \/\/ admin:start\n  "\/admin",\n  \/\/ admin:end/  \/\/ admin:start\n  "\/admin",\n  \/\/ admin:end\n  "\/account",\n  "\/billing",/' \
  "$tmp/re/src/proxy.ts"
grep -q 'admin:start' "$tmp/re/src/i18n/request.ts" "$tmp/re/src/proxy.ts" || fail "reorder fixture lost admin markers"
(cd "$tmp/re" && STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-z --no-install --no-admin >/dev/null)
grep -qE '"admin"|/admin"' "$tmp/re/src/i18n/request.ts" "$tmp/re/src/proxy.ts" && fail "reordered admin references left"

# An admin entry left outside the markers must stop --no-admin.
mkdir "$tmp/loose"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/loose" -xf -
perl -0pi -e 's/  "legal",\n  \/\/ admin:start\n  "admin",\n  \/\/ admin:end/  "legal",\n  "admin",\n  \/\/ admin:start\n  \/\/ admin:end/' \
  "$tmp/loose/src/i18n/request.ts"
grep -q '"admin"' "$tmp/loose/src/i18n/request.ts" || fail "loose admin fixture lost the namespace"
err=$(cd "$tmp/loose" && STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-loose --no-install --no-admin 2>&1) &&
  fail "loose admin entry accepted"
grep -q 'admin references left' <<<"$err" || fail "loose admin entry (got: $err)"
grep -q '"name": "starter"' "$tmp/loose/package.json" || fail "loose admin entry mutated package.json"

# Broken markers must stop init before the template is rewritten.
mkdir "$tmp/mark"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/mark" -xf -
perl -ni -e 'print unless m{admin:end}' "$tmp/mark/src/proxy.ts"
err=$(cd "$tmp/mark" && STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-mark --no-install --no-admin 2>&1) &&
  fail "unbalanced admin markers accepted"
grep -q 'admin markers' <<<"$err" || fail "unbalanced admin markers (got: $err)"
grep -q '"name": "starter"' "$tmp/mark/package.json" || fail "unbalanced markers mutated package.json"

# Reformatted biome ignore still has to disappear.
mkdir "$tmp/bio"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/bio" -xf -
perl -pi -e 's/"!src\/shared\/ds"/"\\u0021src\/shared\/ds"/' "$tmp/bio/biome.json"
grep -q '\\u0021src/shared/ds' "$tmp/bio/biome.json" || fail "biome fixture lost the escaped ignore"
(cd "$tmp/bio" && STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-bio --no-install --no-admin >/dev/null)
grep -qE '!src/shared/ds|\\u0021src/shared/ds' "$tmp/bio/biome.json" && fail "reformatted biome ignore left behind"
grep -q '!src/shared/ui' "$tmp/bio/biome.json" || fail "biome ignore removal dropped other entries"

# A failed init keeps the same port range and can be resumed.
mkdir "$tmp/resume"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/resume" -xf -
perl -pi -e 's/^rm -f scripts\/init.sh scripts\/init.test.sh "\$state_file"$/exit 1/' "$tmp/resume/scripts/init.sh"
grep -q '^exit 1$' "$tmp/resume/scripts/init.sh" || fail "resume fixture did not interrupt init"
(cd "$tmp/resume" && STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-r --no-install --no-admin >/dev/null) &&
  fail "interrupted init succeeded"
grep -q '"name": "loja-r"' "$tmp/resume/package.json" || fail "interrupted init did not rename"
grep -q 'next dev -p 3010' "$tmp/resume/package.json" && fail "interrupted init kept the template port"
port_before=$(sed -n 's/.*"dev": "next dev -p \([0-9]*\)".*/\1/p' "$tmp/resume/package.json")
secret_before=$(sed -n 's/^BETTER_AUTH_SECRET=//p' "$tmp/resume/.env.local")
cp "$root/scripts/init.sh" "$tmp/resume/scripts/init.sh"
(cd "$tmp/resume" && STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-r --no-install --no-admin >/dev/null)
grep -q "next dev -p ${port_before}" "$tmp/resume/package.json" || fail "resume changed the app port"
grep -q "^BETTER_AUTH_SECRET=${secret_before}$" "$tmp/resume/.env.local" || fail "resume rotated the secret"
[[ ! -e "$tmp/resume/scripts/init.sh" && ! -e "$tmp/resume/.init-state" ]] || fail "resume left init state behind"
[[ $(grep -c '^loja-r ' "$tmp/ports") -eq 1 ]] || fail "resume reserved the slug twice"

# A fresh copy cannot take a slug that is already reserved.
mkdir "$tmp/dup"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/dup" -xf -
err=$(cd "$tmp/dup" && STARTER_PORT_REGISTRY="$tmp/ports" STARTER_SKIP_GIT=1 ./scripts/init.sh loja-x --no-install --no-admin 2>&1) &&
  fail "duplicate slug accepted"
grep -q 'already reserved' <<<"$err" || fail "duplicate slug (got: $err)"
grep -q '"name": "starter"' "$tmp/dup/package.json" || fail "duplicate slug mutated package.json"

# Bad input is refused with a specific error, before any file is rewritten.
refuse() {
  local msg=$1
  shift
  local err
  err=$("$@" 2>&1) && fail "$msg (accepted)"
  grep -q "$msg" <<<"$err" || fail "$msg (got: $err)"
}
mkdir "$tmp/b"
tar -C "$root" --exclude=node_modules --exclude=.git --exclude=.next --exclude=.env.local -cf - . | tar -C "$tmp/b" -xf -
cd "$tmp/b"
refuse "slug must match" ./scripts/init.sh 'Bad_Slug' --no-install --no-admin
refuse "slug 'starter' is reserved" ./scripts/init.sh starter --no-install --no-admin
refuse "display name cannot contain" ./scripts/init.sh ok-slug 'x"y' --no-install --no-admin
refuse "unexpected argument" ./scripts/init.sh ok-slug 'Ok Slug' extra --no-install --no-admin
refuse "invalid admin e-mail" ./scripts/init.sh ok-slug --no-install --admin='a@b.co;rm'
refuse "either --admin" ./scripts/init.sh ok-slug --no-install --admin=dono@example.com --no-admin
grep -q '"name": "starter"' package.json || fail "refused init mutated package.json"
echo "init.test: ok"
