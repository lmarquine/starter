# Briefing: esqueleto de admin no Starter

Data: 2026-12-20. Status: aprovado em 2026-12-20 e implementado.
Fonte do DS: `Web2View-Design-System-v1.0.0/web2view-ds` (M08).

## 1. Objetivo

Um projeto novo não deve nascer com o painel administrativo vazio. O starter entrega um **esqueleto**: padrão visual e modelos de tela que cada projeto completa. Site institucional não precisa de admin, então o `init.sh` pergunta.

## 2. Decisões

| Tema | Decisão |
|---|---|
| Escopo | Telas de referência com dados de exemplo, mais a listagem de usuários real |
| Acesso | Papel `admin` sempre verificado no servidor; 2FA exigido em produção |
| Primeiro admin | `init.sh` pergunta o e-mail (`ADMIN_EMAILS`); vale após o e-mail verificado |
| Marca | Arquivo de tokens no código, sem tela e sem banco |
| Idioma | pt-BR e en |
| DS | Fontes copiadas para o repo, com CSS isolado |
| Projetos existentes | Fora do escopo |

**Fora da base** (cada projeto adiciona se precisar): organizações, cobranças, auditoria, telas de LGPD, ações em usuários (banir, papel, excluir, impersonar), branding editável.

## 3. `init.sh`

`Vai ter área de admin? [s/N]` e, se sim, `E-mail do primeiro admin`.

- Flags: `--admin=<email>` e `--no-admin`. Sem terminal e sem flags: sem admin.
- Sem admin, o script apaga as pastas do admin, o DS copiado e as dependências usadas só por ele.
- A coluna `role` fica no schema nos dois casos, para não haver migration por variante.
- A função `newproject` não muda. Ela copia com `git archive HEAD`, então o admin só chega a projetos novos depois de commitado.

## 4. Telas

| Rota | Conteúdo | Dados |
|---|---|---|
| `/admin` | Visão geral com indicadores | exemplo |
| `/admin/users` | Listagem com busca, ordenação e paginação no servidor; somente leitura | **reais** |
| `/admin/examples/detail` | Detalhe de registro | exemplo |
| `/admin/examples/form` | Formulário com validação | exemplo |
| `/admin/examples/settings` | Configurações em seções | exemplo |
| `/admin/examples/states` | Carregando, vazio, sem resultado, erro, sem permissão | exemplo |

As telas de exemplo são marcadas como tal na interface. `docs/admin/guia.md` explica como transformar um modelo em tela real, usando Usuários como referência.

## 5. Arquitetura

```
src/shared/ds/                  fontes copiadas do DS
src/app/[locale]/(site)/        rotas atuais, movidas, com header e footer do site
src/app/[locale]/(admin)/admin/ root layout próprio
src/features/admin/             domain, application, infra, ui
src/features/admin/brand.css    cores, fontes e raio do projeto
messages/<locale>/admin.json
```

- **Acesso:** papel em campo adicional do usuário no Better Auth, que o cadastro não aceita como entrada. Dispensa o plugin `admin`, que traria endpoints de banir e impersonar sem uso. Confirmar na documentação na implementação.
- **Isolamento de CSS:** root layouts separados. Confirmar no Next 16 com `next/root-params`.

## 6. Marca e correção do tema escuro

O DS só define as cores escuras das quatro marcas fixas, então uma cor nova fica ilegível no tema escuro. Correção: derivar do `--w2v-primary`, com `color-mix`, as cores de destaque e de texto do tema escuro, e trocar o branco fixo de `.brandmark`. Um teste falha se o contraste ficar abaixo de 4,5:1 em qualquer dos temas.

## 7. Cópia do DS

- **Copiar:** componentes usados de `ui`; `AppShell`, `PageHeader`, `ListPage`, `DetailPage`, `DataGrid`, `OperationalState`, `storage` de `patterns`; `theme.css` sem `:root` e sem marcas de demonstração; o recorte de `app/globals.css` que os pacotes não trazem (`h1`, `box-sizing`, fonte, indicadores, `.sidebar-bottom`).
- **Não copiar:** `modules`, `contracts`, `tenant` (só a lógica de contraste, no teste), `WidgetBoard`, `Wizard`, dados de demonstração.
- **Adaptar:** menu com `Link` no lugar de `button`; textos fixos recebidos por prop (pt-BR e en); locale `en` no lugar de `en-US`.
- **Dependências:** os pacotes Radix usados, `@tanstack/react-table`, `clsx`, `tailwind-merge`.
- **Usuários:** salvar visualização e exportar CSV desligados (gravariam ou exportariam dados pessoais sem registro).

## 8. Critérios de aceite

- Visitante e usuário sem papel não acessam nenhuma rota nem Server Action do admin; em produção, admin sem 2FA também não.
- Admin funciona em claro, escuro, pt-BR, en e em tela de celular.
- O site público continua visualmente igual e os E2E atuais passam.
- `init.test.sh` cobre com e sem admin, e as duas variantes passam em `typecheck` e `build`.
- `pnpm biome check && pnpm typecheck && pnpm build`, testes e Snyk sem pendências.

## 9. Premissas (corrija se necessário)

1. O arquivo de marca vale só para o admin; o site continua com o `globals.css`.
2. Entrega única.
