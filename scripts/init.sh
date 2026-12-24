#!/usr/bin/env bash
# One-time setup of a project created from this template:
#   ./scripts/init.sh <slug> ["Display Name"] [--no-install] [--admin=<email> | --no-admin]
# Without either admin flag it asks on a terminal, and defaults to no admin otherwise.
# Renames starter/Starter, gives the project its own port range, writes .env.local,
# then (unless --no-install) installs deps, starts Docker and migrates.
# Deletes itself and commits only after that succeeds. If install or migrate fails,
# run the same command again: the reserved ports and rewritten files are reused.
set -euo pipefail
cd "$(dirname "$0")/.."

die() { echo "init: $*" >&2; exit 1; }

install=1
admin=""        # yes | no | "" (ask)
admin_email=""
saw_admin=0
saw_no_admin=0
args=()
for a in "$@"; do
  case "$a" in
    --no-install) install=0 ;;
    --admin=*)
      saw_admin=1
      admin=yes
      admin_email="${a#--admin=}"
      ;;
    --no-admin) saw_no_admin=1 admin=no ;;
    --*) die "unknown option $a" ;;
    *) args+=("$a") ;;
  esac
done
[[ $saw_admin -eq 1 && $saw_no_admin -eq 1 ]] && die "use either --admin=<email> or --no-admin"
[[ ${#args[@]} -le 2 ]] || die "unexpected argument '${args[2]}'"
slug="${args[0]:-}"
name="${args[1]:-}"
[[ "$slug" =~ ^[a-z][a-z0-9-]{1,39}$ ]] || die "slug must match ^[a-z][a-z0-9-]{1,39}$ (got '${slug}')"
[[ "$slug" != starter ]] || die "slug 'starter' is reserved"
[[ -z "$name" ]] && name=$(sed -E 's/(^|-)([a-z])/\1\u\2/g; s/-/ /g' <<<"$slug")
[[ "$name" =~ [\"\\\$\`\<\>] || "$name" == *$'\n'* ]] && die "display name cannot contain \" \\ \$ \` < > or newlines"
command -v perl >/dev/null || die "perl is required"
command -v openssl >/dev/null || die "openssl is required"
command -v node >/dev/null || die "node is required"
command -v flock >/dev/null || die "flock is required"

current_name=$(node -p "require('./package.json').name")
state_file=.init-state
resume=0
saved_admin=""
saved_offset=""

read_state() {
  saved_slug=$(sed -n 's/^slug=//p' "$state_file")
  saved_admin=$(sed -n 's/^admin=//p' "$state_file")
  saved_offset=$(sed -n 's/^offset=//p' "$state_file")
  saved_phase=$(sed -n 's/^phase=//p' "$state_file")
}

write_state() {
  cat >"$state_file" <<EOF
slug=$slug
offset=$offset
admin=$admin
phase=$1
EOF
}

if [[ -f "$state_file" ]]; then
  read_state
  [[ "$saved_slug" == "$slug" ]] || die "init state is for '${saved_slug}'"
  [[ "$saved_phase" == ready ]] || die "previous init stopped while rewriting files; start from a fresh copy"
  [[ "$current_name" == "$slug" ]] || die "init state does not match package.json"
  if [[ -n "$admin" && "$admin" != "$saved_admin" ]]; then
    die "admin flag does not match interrupted init"
  fi
  admin=$saved_admin
  resume=1
elif [[ "$current_name" != starter ]]; then
  die "already initialized (package.json name is not 'starter')"
fi

if [[ $resume -eq 0 && -z "$admin" ]]; then
  admin=no
  if [[ -t 0 ]]; then
    read -rp "Vai ter área de admin? [s/N] " answer
    if [[ "$answer" =~ ^[sSyY] ]]; then
      admin=yes
      read -rp "E-mail do primeiro admin: " admin_email
    fi
  fi
fi
if [[ $resume -eq 0 && "$admin" == yes ]]; then
  [[ "$admin_email" =~ ^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$ ]] || die "invalid admin e-mail '${admin_email}'"
fi

admin_files=(CLAUDE.md docs/decisions.md src/i18n/request.ts src/proxy.ts)
assert_admin_markers() {
  local f starts ends
  for f in "${admin_files[@]}"; do
    [[ -f "$f" ]] || die "missing $f"
    starts=$(grep -cE '^[[:space:]]*(//|<!--)[[:space:]]*admin:start([[:space:]]*-->)?[[:space:]]*$' "$f" || true)
    ends=$(grep -cE '^[[:space:]]*(//|<!--)[[:space:]]*admin:end([[:space:]]*-->)?[[:space:]]*$' "$f" || true)
    [[ "$starts" == 1 && "$ends" == 1 ]] || die "admin markers missing or duplicated in $f"
    perl -ne '
      if (m{^\s*(?://|<!--)\s*admin:start\s*(?:-->)?\s*$}) { $s++; die "order\n" if $e }
      if (m{^\s*(?://|<!--)\s*admin:end\s*(?:-->)?\s*$}) { $e++; die "order\n" unless $s == 1 && $e == 1 }
      END { die "order\n" unless $s == 1 && $e == 1 }
    ' "$f" >/dev/null || die "admin markers out of order in $f"
  done
  perl -ne '
    if (m{^\s*//\s*admin:start\s*$}) { $in = 1; next }
    if (m{^\s*//\s*admin:end\s*$}) { $in = 0; next }
    exit 1 if !$in && /"admin"/;
  ' src/i18n/request.ts || die "admin references left outside markers in src/i18n/request.ts"
  perl -ne '
    if (m{^\s*//\s*admin:start\s*$}) { $in = 1; next }
    if (m{^\s*//\s*admin:end\s*$}) { $in = 0; next }
    exit 1 if !$in && m{"/admin"};
  ' src/proxy.ts || die "admin references left outside markers in src/proxy.ts"
  perl -ne '
    if (m{^\s*<!--\s*admin:start\s*-->\s*$}) { $in = 1; next }
    if (m{^\s*<!--\s*admin:end\s*-->\s*$}) { $in = 0; next }
    exit 1 if !$in && /docs\/admin|features\/admin|shared\/ds|\(admin\)/;
  ' CLAUDE.md docs/decisions.md || die "admin references left outside markers in docs"
}
strip_admin_markers() {
  perl -ni -e 'print unless m{^\s*(?://|<!--)\s*admin:(?:start|end)\s*(?:-->)?\s*$}' "$@"
}
drop_admin_blocks() {
  local f
  for f in "$@"; do
    perl -ni -e '
      if (m{^\s*(?://|<!--)\s*admin:start\s*(?:-->)?\s*$}) { $skip = 1; next }
      if (m{^\s*(?://|<!--)\s*admin:end\s*(?:-->)?\s*$}) { $skip = 0; next }
      print unless $skip;
      END { exit 1 if $skip }
    ' "$f" || die "admin markers left open in $f"
  done
}
remove_ds_ignore() {
  node <<'EOF'
const fs = require("fs");
const biome = JSON.parse(fs.readFileSync("biome.json", "utf8"));
const includes = biome.files && biome.files.includes;
if (!Array.isArray(includes)) {
  console.error("init: biome.json files.includes is missing");
  process.exit(1);
}
biome.files.includes = includes.filter((entry) => entry !== "!src/shared/ds");
if (biome.files.includes.includes("!src/shared/ds")) process.exit(1);
fs.writeFileSync("biome.json", `${JSON.stringify(biome, null, 2)}\n`);
EOF
}

if [[ $resume -eq 0 ]]; then
  assert_admin_markers
fi

# --- ports: base + k*100; k recorded in a registry so stopped projects keep theirs ---
registry="${STARTER_PORT_REGISTRY:-${XDG_CONFIG_HOME:-$HOME/.config}/starter/ports}"
mkdir -p "$(dirname "$registry")"
touch "$registry"
BASE_PORTS=(3010 3020 5440 6390 1025 8025 9000 9001) # app, email preview, pg, redis, smtp, mailpit ui, s3, s3 console
port_busy() { [[ -n "$(ss -ltnH "sport = :$1" 2>/dev/null)" ]]; }
offset=""
# Reserve k before mutating files so two inits cannot pick the same range.
exec 9>"${registry}.lock"
flock 9
if [[ $resume -eq 1 ]]; then
  offset=$saved_offset
  grep -qE "^${slug} ${offset}$" "$registry" || die "port registry is missing ${slug}"
else
  grep -qE "^${slug} " "$registry" && die "slug '${slug}' already reserved in $registry"
  for k in $(seq 1 50); do # k=0 is the template's own range
    grep -qE "^[^ ]+ $k$" "$registry" && continue
    busy=0
    for p in "${BASE_PORTS[@]}"; do port_busy $((p + k * 100)) && { busy=1; break; }; done
    [[ $busy -eq 0 ]] && { offset=$k; break; }
  done
  [[ -n "$offset" ]] || die "no free port range found (registry: $registry)"
  echo "$slug $offset" >>"$registry"
  write_state mutating
fi
flock -u 9

if [[ $resume -eq 0 ]]; then
  # --- admin area (optional) ---
  if [[ "$admin" == yes ]]; then
    strip_admin_markers "${admin_files[@]}"
    grep -qE 'admin:(start|end)' "${admin_files[@]}" && die "admin markers left after --admin"
    grep -q '"admin"' src/i18n/request.ts || die "admin namespace removed despite --admin"
    grep -q '"/admin"' src/proxy.ts || die "admin route removed despite --admin"
  else
    rm -rf 'src/app/[locale]/(admin)' src/features/admin src/shared/ds messages/*/admin.json e2e/admin docs/admin
    drop_admin_blocks "${admin_files[@]}"
    remove_ds_ignore
    grep -qE 'admin:(start|end)' "${admin_files[@]}" && die "admin markers left after --no-admin"
    grep -qE '"admin"|"/admin"' src/i18n/request.ts src/proxy.ts && die "admin references left after --no-admin"
    grep -qE 'docs/admin|features/admin|shared/ds|\(admin\)' CLAUDE.md docs/decisions.md && die "admin references left after --no-admin"
    node -e 'const b=require("./biome.json"); if ((b.files.includes||[]).includes("!src/shared/ds")) process.exit(1)' ||
      die "could not remove biome ignore for src/shared/ds"
    # Admin-only dependencies. The lockfile must follow, or CI's --frozen-lockfile fails.
    pnpm remove --lockfile-only @radix-ui/react-dialog @tanstack/react-table >/dev/null ||
      die "could not remove admin dependencies"
    grep -qE '@tanstack/react-table|@radix-ui/react-dialog"' package.json && die "admin dependencies left"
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
  write_state ready
fi

app_port=$((3010 + offset * 100))
echo "init: $name ($slug) → app :$app_port, postgres :$((5440 + offset * 100)), mailpit :$((8025 + offset * 100))"

if [[ $install -eq 1 ]]; then
  pnpm install
  docker compose up -d --wait postgres redis mailpit s3
  docker compose up s3-setup
  pnpm db:migrate
  pnpm exec lefthook install
fi

rm -f scripts/init.sh scripts/init.test.sh "$state_file"

if [[ "${STARTER_SKIP_GIT:-0}" != "1" ]]; then
  [[ -d .git ]] || git init -q -b main
  git add -A
  git commit -q --no-verify -m "chore: init $slug"
fi

if [[ $install -eq 1 ]]; then
  echo "init: done → pnpm dev (http://localhost:$app_port)"
else
  echo "init: next → pnpm install && docker compose up -d && pnpm db:migrate && pnpm exec lefthook install"
fi
