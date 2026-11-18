---
name: nova-feature
description: Cria o esqueleto de uma feature (domain/application/infra/ui) com teste falhando primeiro (TDD). Use quando o usuário pedir uma nova feature, módulo ou domínio no Starter.
---

# Nova feature (TDD, feature-sliced)

Argumento: nome da feature em kebab-case (ex.: `notifications`) + objetivo em uma frase.

1. **Entenda o escopo**: leia `docs/decisions.md` e `CLAUDE.md`. Liste callers, tabelas e rotas afetadas.
2. **Schema** (se precisar de tabela): edite `src/db/schema/app.ts` (nunca `auth.ts`, que é gerado por `pnpm auth:generate`), rode `pnpm db:generate` e revise o SQL em `drizzle/`.
3. **RED**: crie o teste antes do código:
   - regra pura → `src/features/<f>/domain/<x>.test.ts`
   - use-case → `src/features/<f>/application/<x>.test.ts` com fakes das portas
   - repositório → `src/features/<f>/infra/<x>.int.test.ts` usando `startTestDb()` de `src/test/pg.ts`
   Rode `pnpm test` / `pnpm test:int` e confirme que falha pelo motivo certo.
4. **GREEN**: implemente o mínimo:
   - `domain/`: funções puras, sem Next/DB/env.
   - `application/`: use-cases recebem dependências por parâmetro (portas = interfaces TS). Sem container de DI.
   - `infra/`: Drizzle (recebe `db` por parâmetro), clientes HTTP, adapters.
   - `ui/`: componentes da feature; Server Actions finas que validam com Zod, autorizam via `getSession()` e chamam o use-case.
   - Rotas em `src/app/[locale]/<rota>/` só compõem componentes da feature.
5. **i18n**: crie `messages/pt-BR/<f>.json` e `messages/en/<f>.json` e adicione `<f>` em `NAMESPACES` (`src/i18n/request.ts`).
6. **E2E**: fluxo crítico em `e2e/<f>/*.spec.ts` (helpers em `e2e/support/`).
7. **Gates**: `pnpm biome check && pnpm typecheck && pnpm test && pnpm test:int && pnpm test:e2e && pnpm build`.

Regras: leitura de sessão/cookies/headers só dentro de `<Suspense>` (Cache Components); env só no servidor (`@/shared/config/env`); nada de `any`/`console.log`.
