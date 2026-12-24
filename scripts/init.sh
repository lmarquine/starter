#!/usr/bin/env bash
# One-time setup of a project created from this template:
#   ./scripts/init.sh <slug> ["Display Name"] [--no-install] [--admin=<email> | --no-admin]
# Without either admin flag it asks on a terminal, and defaults to no admin otherwise.
# Renames starter/Starter, gives the project its own port range, writes .env.local,
# commits, then (unless --no-install) installs deps, starts Docker and migrates.
# Deletes itself; re-running on an initialized project is refused.
set -euo pipefail
cd "$(dirname "$0")/.."

die() { echo "init: $*" >&2; exit 1; }

install=1
admin=""        # yes | no | "" (ask)
admin_email=""
args=()
for a in "$@"; do
  case "$a" in
    --no-install) install=0 ;;
    --admin=*) admin=yes admin_email="${a#--admin=}" ;;
    --no-admin) admin=no ;;
    --*) die "unknown option $a" ;;
    *) args+=("$a") ;;
  esac
done
slug="${args[0]:-}"
name="${args[1]:-}"
[[ "$slug" =~ ^[a-z][a-z0-9-]{1,39}$ ]] || die "slug must match ^[a-z][a-z0-9-]{1,39}$ (got '${slug}')"
[[ -z "$name" ]] && name=$(sed -E 's/(^|-)([a-z])/\1\u\2/g; s/-/ /g' <<<"$slug")
[[ "$name" =~ [\"\\\$\`\<\>] || "$name" == *$'\n'* ]] && die "display name cannot contain \" \\ \$ \` < > or newlines"
grep -q '"name": "starter"' package.json || die "already initialized (package.json name is not 'starter')"
command -v perl >/dev/null || die "perl is required"
command -v openssl >/dev/null || die "openssl is required"

if [[ -z "$admin" ]]; then
  admin=no
  if [[ -t 0 ]]; then
    read -rp "Vai ter área de admin? [s/N] " answer
    if [[ "$answer" =~ ^[sSyY] ]]; then
      admin=yes
      read -rp "E-mail do primeiro admin: " admin_email
    fi
  fi
fi
if [[ "$admin" == yes ]]; then
  [[ "$admin_email" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || die "invalid admin e-mail '${admin_email}'"
fi

# --- ports: base + k*100; k recorded in a registry so stopped projects keep theirs ---
registry="${STARTER_PORT_REGISTRY:-${XDG_CONFIG_HOME:-$HOME/.config}/starter/ports}"
mkdir -p "$(dirname "$registry")"
touch "$registry"
BASE_PORTS=(3010 3020 5440 6390 1025 8025 9000 9001) # app, email preview, pg, redis, smtp, mailpit ui, s3, s3 console
port_busy() { [[ -n "$(ss -ltnH "sport = :$1" 2>/dev/null)" ]]; }
offset=""
for k in $(seq 1 50); do # k=0 is the template's own range
  grep -qE "^[^ ]+ $k$" "$registry" && continue
  busy=0
  for p in "${BASE_PORTS[@]}"; do port_busy $((p + k * 100)) && { busy=1; break; }; done
  [[ $busy -eq 0 ]] && { offset=$k; break; }
done
[[ -n "$offset" ]] || die "no free port range found (registry: $registry)"

# --- admin area (optional) ---
if [[ "$admin" == yes ]]; then
  perl -pi -e 's/^<!-- admin:(start|end) -->\n//' CLAUDE.md
else
  rm -rf 'src/app/[locale]/(admin)' src/features/admin src/shared/ds messages/*/admin.json e2e/admin docs/admin
  perl -pi -e 's/, "admin"\] as const/] as const/' src/i18n/request.ts
  perl -pi -e 's/, "\/admin"\]/]/' src/proxy.ts
  perl -ni -e 'print unless m{"!src/shared/ds"}' biome.json
  perl -0pi -e 's/<!-- admin:start -->.*?<!-- admin:end -->\n?//s' CLAUDE.md
  # Admin-only dependencies. The lockfile must follow, or CI's --frozen-lockfile fails.
  pnpm remove --lockfile-only @radix-ui/react-dialog @tanstack/react-table >/dev/null 2>&1 ||
    echo "init: aviso: não removi as dependências do admin; rode 'pnpm remove @radix-ui/react-dialog @tanstack/react-table'"
fi

# Text files we own (lockfile and binaries excluded).
mapfile -t files < <(grep -rlI --exclude=pnpm-lock.yaml --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.next --exclude-dir=scripts -e '' .)

for p in "${BASE_PORTS[@]}"; do
  n=$((p + offset * 100))
  # Only host-side occurrences: URLs, CLI flags, compose host ports, docs. Container ports (s3:9000, :5432) stay.
  P=$p N=$n perl -pi -e '
    s/\blocalhost:$ENV{P}\b/localhost:$ENV{N}/g;
    s/"$ENV{P}:(\d)/"$ENV{N}:$1/g;
    s/(-p |PORT:-|--port |PORT = | :)$ENV{P}\b/$1$ENV{N}/g;
  ' "${files[@]}"
done

# --- names (display name first: it is the capitalized token) ---
perl -pi -e 's/^NEXT_PUBLIC_APP_NAME=Starter$/NEXT_PUBLIC_APP_NAME="Starter"/' .env.example
NAME="$name" SLUG="$slug" perl -pi -e 's/Starter/$ENV{NAME}/g; s/\bstarter\b/$ENV{SLUG}/g' "${files[@]}"

# README: drop the template-only section.
perl -0pi -e 's/<!-- template:start -->.*?<!-- template:end -->\n?//s' README.md

# --- env ---
[[ -f .env.local ]] || cp .env.example .env.local
secret=$(openssl rand -base64 32)
SECRET="$secret" perl -pi -e 's/^BETTER_AUTH_SECRET=.*/BETTER_AUTH_SECRET=$ENV{SECRET}/' .env.local
[[ "$admin" == yes ]] && EMAIL="$admin_email" perl -pi -e 's/^ADMIN_EMAILS=.*/ADMIN_EMAILS=$ENV{EMAIL}/' .env.local

echo "$slug $offset" >>"$registry"
rm -f scripts/init.sh scripts/init.test.sh

if [[ "${STARTER_SKIP_GIT:-0}" != "1" ]]; then
  [[ -d .git ]] || git init -q -b main
  git add -A
  git commit -q --no-verify -m "chore: init $slug"
fi

app_port=$((3010 + offset * 100))
echo "init: $name ($slug) → app :$app_port, postgres :$((5440 + offset * 100)), mailpit :$((8025 + offset * 100))"

if [[ $install -eq 1 ]]; then
  pnpm install
  docker compose up -d --wait postgres redis mailpit s3
  docker compose up s3-setup
  pnpm db:migrate
  pnpm exec lefthook install
  echo "init: done → pnpm dev (http://localhost:$app_port)"
else
  echo "init: next → pnpm install && docker compose up -d && pnpm db:migrate && pnpm exec lefthook install"
fi
