# Starter — decisões de stack e arquitetura

Data: 2026-11-17. Fonte de verdade para o setup; o `CLAUDE.md` resume isto.

## Produto
- Plataforma **B2C** (usuário individual, sem organizações/tenants).
- Idiomas: **next-intl**, `pt-BR` padrão sem prefixo, `/en` (`localePrefix: "as-needed"`).

## Stack
| Área | Escolha |
|---|---|
| Framework | Next.js (latest, App Router, RSC, Server Actions), TypeScript strict |
| UI | Tailwind + shadcn/ui; pacote Pro fora do repo em `~/Sites/shadcn/source`, copiar só o usado |
| Estado client | Zustand (somente estado de UI) |
| Dados | RSC para leitura, Server Actions + Zod para mutação. Sem TanStack Query até precisar |
| Banco | Postgres + **Drizzle** (migrations via drizzle-kit) |
| Auth | Better Auth: e-mail+senha (verificação/reset), magic link, OTP e-mail, 2FA TOTP, passkey, Google, LinkedIn |
| Rate limit | Better Auth rateLimit com storage Redis |
| E-mail | React Email; porta `EmailSender` com adapters: Mailpit (dev/E2E), Resend (pré-lançamento), AWS SES (prod) via `EMAIL_PROVIDER` |
| Storage | S3 API (`@aws-sdk/client-s3`): RustFS local, Backblaze B2 em prod; presigned PUT, bucket privado |
| Pagamentos | Porta `PaymentGateway`: Stripe (cartão/assinatura, `@better-auth/stripe`) + Woovi (Pix); webhooks idempotentes |
| Env | `@t3-oss/env-nextjs` + Zod; providers sociais/pagamento desligam se env ausente |
| Observabilidade | Sentry (client/server/edge) |
| Tooling | pnpm, Biome, lefthook + commitlint, `tsc --noEmit` |
| Testes | Vitest + Testing Library (unit), Testcontainers Postgres (integração repos), Playwright E2E (Mailpit para e-mails, WebAuthn virtual authenticator para passkey) |
| Dev local | docker compose: Postgres, Redis, Mailpit, RustFS (S3; imagens MinIO deixaram de ser públicas) |
| Infra | Railway (app + Postgres + Redis); migrations no pre-deploy |
| CI | GitHub Actions: biome, typecheck, vitest, playwright |

<!-- admin:start -->
## Admin (opcional)
Esqueleto de painel em `/admin` (Web2View DS copiado, CSS isolado por root layout próprio). Papel `admin` em campo
adicional do usuário, sem o plugin `admin` do Better Auth; 2FA exigido em produção pela origem da sessão. Ver `docs/admin/`.
<!-- admin:end -->

## Arquitetura (feature-sliced leve)
```
src/
  app/[locale]/(site)/... # rotas finas do site: chamam use-cases
  features/<domínio>/
    domain/               # regras puras, sem Next/DB
    application/          # use-cases (recebem portas por parâmetro)
    infra/                # drizzle repos, adapters externos
    ui/                   # componentes da feature
  shared/                 # ui (shadcn), lib, config/env, i18n
  db/                     # schema drizzle + client
```
- Sem container de DI: dependências passadas como argumento; fakes em teste.
- TDD: teste falhando antes de cada use-case/regra; E2E por fluxo crítico.

## Escopo v0
1. Fundação: scaffold, tooling, docker, env, CI, config Claude.
2. Auth completo + telas + E2E.
3. Perfil + upload de avatar.
4. LGPD: exportar/excluir conta, consentimento de cookies, termos/privacidade.
5. Pagamentos Stripe + Woovi.

## Config do Claude
- `CLAUDE.md` do projeto, `.claude/settings.json` (allowlist + hooks: biome format e vitest related após edição),
  skill `nova-feature` (esqueleto domain/application/infra/ui + teste falhando), `.mcp.json` (context7, Playwright, Railway, Postgres read-only dev).

## Pendências por projeto
- Criar credenciais: Google OAuth, LinkedIn (produto "Sign In with LinkedIn using OpenID Connect"), Resend, Stripe, Woovi, Sentry, B2.
