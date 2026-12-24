# Admin: guia de uso

## Acesso
- `ADMIN_EMAILS` (separados por vírgula) libera quem já verificou o e-mail. Em produção, configure no Railway.
- Outra forma: `update "user" set role = 'admin' where email = '...'`.
- Em produção é preciso ativar o 2FA em `/account`, sair e entrar de novo com o código (ou usar passkey).
  Login social, magic link e **código por e-mail** não contam como segundo fator: use o app autenticador,
  um backup code ou passkey.
- Contas de admin só cadastram passkey, desativam o 2FA ou veem segredo e backup codes numa sessão com segundo fator.
- **Primeiro admin:** ative o 2FA logo depois de criar a conta. Até lá, quem controlar o e-mail pode tomar a conta.
- Papel e e-mail são lidos do banco a cada acesso: revogar vale no próximo clique.

## Marca
Edite `src/features/admin/brand.css` (cor principal, texto sobre ela, raio, fonte). As cores do tema escuro
são calculadas; `pnpm test` falha se o contraste ficar abaixo de 4,5:1. Fonte própria: carregue com
`next/font` no layout `(admin)` e use a variável em `--w2v-font`.

## Criar uma tela
1. Copie o modelo mais próximo em `src/app/[locale]/(admin)/admin/examples/`.
2. Mantenha o `<AdminPage content={content} />`: ele checa o acesso (o layout não roda de novo na navegação) e dá à tela
   o `Suspense` próprio que o Next exige. Server Actions checam com `getAdminAccess()`.
3. Adicione o item em `MENU` (`src/features/admin/ui/admin-shell.tsx`) e os textos em `messages/*/admin.json`.
4. Para listagem com dados reais, siga Usuários: `domain/user-query.ts` (Zod com lista de colunas ordenáveis),
   `infra/user-repository.ts` (teste de integração), `ui/users-actions.ts` (checa o acesso) e `ui/users-grid.tsx`.

Telas com dados pessoais: deixe `allowExport` e `allowSavedViews` desligados até existir auditoria.

Remover os modelos: apague a pasta `examples/`, o grupo `examples` do `MENU` e as chaves correspondentes.
