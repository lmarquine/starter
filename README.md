# Starter

Next.js 16 · Better Auth · Drizzle/Postgres · shadcn/ui · next-intl · Vitest · Playwright.

<!-- template:start -->
## Novo projeto a partir deste template

```bash
newproject loja-x "Loja X"     # função do ~/.bashrc: copia o template e roda o init
# ou, manualmente, a partir de uma cópia/clone do template:
./scripts/init.sh loja-x "Loja X" [--no-install] [--admin=voce@exemplo.com | --no-admin]
```

Sem essas flags, o `init` pergunta se o projeto terá área de admin. Sem admin, as telas, o design system e as dependências dele são apagados.

O `init` troca `starter`/`Starter` pelo slug/nome, dá ao projeto uma faixa de portas própria
(base + k·100, registrada em `~/.config/starter/ports`), gera `.env.local` com `BETTER_AUTH_SECRET`,
instala dependências, sobe o Docker e migra, e só então faz o commit inicial e se apaga.
Se essa etapa falhar, rode o mesmo comando de novo: o init retoma sem trocar a faixa de portas.
Para liberar a faixa de um projeto apagado, remova a linha daquele slug em `~/.config/starter/ports`.
Autoverificação: `./scripts/init.test.sh`.

Pacote shadcn Pro (licenciado): fica fora do repo em `~/Sites/shadcn/source`; copie só o componente usado.
<!-- template:end -->

```bash
docker compose up -d
cp .env.example .env.local   # gere BETTER_AUTH_SECRET: openssl rand -base64 32
pnpm install && pnpm db:migrate && pnpm dev   # http://localhost:3010 · e-mails em http://localhost:8025
```

Guia de desenvolvimento e arquitetura: [CLAUDE.md](CLAUDE.md). Decisões: [docs/decisions.md](docs/decisions.md).
