@AGENTS.md

# Starter

Plataforma B2C. Decisões de stack e o porquê: `docs/decisions.md`.

## Comandos
```bash
docker compose up -d          # Postgres :5440, Redis :6390, Mailpit :8025 (UI) / :1025, S3 (RustFS) :9000
cp .env.example .env.local    # e gere BETTER_AUTH_SECRET (openssl rand -base64 32)
pnpm db:migrate               # aplica drizzle/*.sql
pnpm dev                      # http://localhost:3010
pnpm test                     # unit + ui (Vitest)
pnpm test:int                 # integração com Postgres/Redis reais (Testcontainers, precisa de Docker)
pnpm test:e2e                 # Playwright (reusa o dev server)
pnpm biome check && pnpm typecheck && pnpm build   # gates antes de commitar (lefthook roda parte disso)
pnpm db:generate              # gera migration após mudar src/db/schema/app.ts
pnpm auth:generate            # regenera src/db/schema/auth.ts após mudar plugins do Better Auth (depois db:generate)
pnpm email:dev                # preview dos templates React Email
```

## Arquitetura (feature-sliced leve)
```
src/app/[locale]/(site)/...   rotas finas do site; root layout em (site)
src/app/api/...               route handlers (auth, webhooks, downloads)
src/features/<f>/
  domain/                     regras puras (sem Next, DB, env) → *.test.ts
  application/                use-cases; dependências via parâmetro (portas = interfaces)
  infra/                      Drizzle repos (recebem db), clientes HTTP, adapters → *.int.test.ts
  ui/                         componentes + server actions finas (Zod → getSession → use-case)
src/shared/{ui,components,lib,config}   shadcn (ui), layout comum, env tipado
src/db/schema/{auth,app}.ts             auth.ts é GERADO (não editar); app.ts é nosso
messages/<locale>/<namespace>.json      um namespace por feature (registrar em src/i18n/request.ts)
e2e/                                    Playwright; helpers em e2e/support (Mailpit, signUpVerified)
```
Features: `auth` (Better Auth), `email` (porta EmailSender: smtp/resend/ses via EMAIL_PROVIDER), `storage` (S3: RustFS dev, Backblaze B2 prod), `legal` (consentimento LGPD, cookies), `account` (perfil, avatar, exportar/excluir dados), `billing` (Stripe assinatura + Woovi Pix).

## Regras que importam aqui
- **Next 16 + Cache Components**: `headers()/cookies()/searchParams`/sessão só dentro de `<Suspense>`; senão o build falha. Middleware é `src/proxy.ts` (checagem otimista); autorização real sempre via DAL `src/features/auth/session.ts`.
- **i18n**: next-intl com `next/root-params`; pt-BR sem prefixo, `/en`. Em Server Actions/route handlers passe `locale` explícito para `getTranslations`. Use `Link/redirect/useRouter` de `@/i18n/navigation`.
- **shadcn base-nova (Base UI)**: `Button` usa `render={<Link/>}`, não `asChild`. Pacote Pro (ShadcnKit, licenciado) fica **fora do repo** em `~/Sites/shadcn/source/ShadcnKit-Nextjs+Version+1.0.0/src/components`; copiar só o componente usado para `src/shared/ui`; se vier em Radix, adaptar ao Base UI.
- **Env** só no servidor via `@/shared/config/env` (t3-env lança se lido no client). Providers opcionais são ligados por `features.*`.
- **Integrações com APIs externas só no servidor, via Server Actions**: o client nunca faz `fetch` direto para API de fornecedor, e URL, domínio e chave do fornecedor nunca aparecem no bundle, no HTML ou no DevTools (só chamadas à nossa origem). O cliente HTTP fica em `features/<f>/infra/`, a Server Action em `features/<f>/ui/` chama o use-case e devolve só os dados que a tela precisa. Route handlers (`src/app/api/*`) só para o que não pode ser Server Action: webhooks, downloads/streams e auth. Exceções: navegação para páginas do fornecedor (ex.: Stripe Checkout) e o túnel do Sentry.
- **Auth**: cadastro por e-mail exige `acceptTerms: true` (hook em `features/auth/server.ts`); toda criação de usuário grava consentimento versionado (`LEGAL_VERSIONS`). Pós-login use `safeNext()`.
- **Webhooks de pagamento**: nunca confiar no status do payload; reconsultar o provedor; processamento idempotente.
- **TDD**: teste falhando primeiro. Domínio → unit; repositório → integração (Testcontainers, `src/test/pg.ts`); fluxo crítico → E2E. Use a skill `nova-feature` para começar uma feature.
- Sem `any`, sem `console.log`, arquivos pequenos, Zod nas bordas, imutabilidade.
- Nunca commitar `.env*` (exceto `.env.example`) nem o pacote Pro inteiro (só os componentes copiados).

<!-- admin:start -->
## Admin
Esqueleto em `src/app/[locale]/(admin)` + `src/features/admin`; visual do Web2View DS em `src/shared/ds` (só no admin). Como criar tela: `docs/admin/guia.md`. Toda página do admin usa `<AdminPage>`; toda Server Action checa `getAdminAccess()`.
<!-- admin:end -->

## Deploy
Railway (`railway.json`): app + Postgres + Redis; `pnpm db:migrate` no pre-deploy; healthcheck `/api/auth/ok`. Variáveis = `.env.example`. Em prod: `EMAIL_PROVIDER=ses`, S3_* do Backblaze B2, `PASSKEY_RP_ID` = domínio.
