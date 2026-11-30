# Governo Imperial de Raphaa

Portal institucional multilíngue com páginas públicas, catálogo i18n por IDs, serviços ao cidadão e painel administrativo. Aplicação executada em Node.js com Next.js e MySQL.

## Requisitos

- Node.js 22 ou superior
- MySQL 8 ou compatível

## Configuração

1. Crie um banco MySQL vazio chamado `raphaa`.
2. Copie `.env.example` para `.env` e defina `DATABASE_URL` e um `SESSION_SECRET` forte (mínimo 32 caracteres). O arquivo `.env` não deve ser versionado.
3. Execute `npm ci`.
4. Aplique `drizzle/mysql/0001_initial.sql` no banco.
5. Inicie em desenvolvimento com `npm run dev`; para produção, `npm run build` e `npm start`.

## Primeiro acesso administrativo

Cadastre uma conta cidadã normalmente e guarde o ID gerado. O painel imperial requer o ID reservado `RPH-81484511-8`. Para provisionar essa conta administrativa, use o script documentado em `scripts/seed-emperor.mjs`, com uma senha definida por você no servidor. Nunca publique senhas ou arquivos `.env`.

## Recursos

- Interface em português, 국어 e inglês americano (`public/i18n/`).
- Cadastro com ID Imperial validado e senha armazenada com scrypt. Sessões assinadas, em cookie HttpOnly e SameSite Lax.
- Solicitações de serviço e gestão no painel imperial usando MySQL.

As contas e solicitações no banco antigo D1 não são migradas automaticamente. A migração estrutural cria um banco MySQL limpo; exporte/import dados separadamente antes de apontar a produção para o novo banco.
