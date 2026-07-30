# Orbital Hub - Instrucoes Universais para Agentes IA (Codex, Cursor, Copilot, Gemini)

> Leia este arquivo INTEGRALMENTE antes de qualquer tarefa.
> Leitura complementar obrigatoria: `design_handoff/README.md`,
> `docs/design-system.md`, `docs/rbac.md`, `docs/regras-negocio.md`.

## Projeto

Portal white-label de gestao para clientes da Agencia Orbital: dashboard,
WhatsApp, aprovacao de criativos, CRM/funil, cobrancas, e-commerce,
financeiro multi-loja, equipe, agenda, Academy, RBAC — mais o painel admin
da agencia (Central Orbital). Prototipo hi-fi em
`design_handoff/Orbital Hub.dc.html` — recriar pixel-perfect.

## Stack

- **Linguagem**: TypeScript (strict mode)
- **Framework**: Next.js App Router (server-side nativo, sem API separada)
- **UI**: Tailwind CSS + shadcn/ui + lucide-react (stroke 1.5) + Recharts
- **ORM**: Drizzle ORM — NUNCA usar Prisma
- **Banco**: PostgreSQL 16 — NUNCA usar SQLite
- **Fila**: BullMQ + Redis para jobs longos
- **Principios**: SOLID (alta coesao, baixo acoplamento)

## Regras Absolutas

### Banco de Dados
1. NUNCA usar SQLite em nenhum ambiente (nem dev, nem teste)
2. NUNCA usar Prisma como ORM — sempre Drizzle
3. NUNCA fazer DELETE fisico — todo delete e logico (soft delete)
4. NUNCA criar tabela sem as colunas de auditoria:
   - `created_at TIMESTAMP NOT NULL DEFAULT now()`
   - `updated_at TIMESTAMP NOT NULL DEFAULT now()`
   - `deleted_at TIMESTAMP NULL`
   - `is_deleted BOOLEAN NOT NULL DEFAULT false`
   - `modified_by UUID NOT NULL`
5. NUNCA criar tabela sem FK constraints configuradas
6. NUNCA usar CASCADE em FK de dados criticos — usar RESTRICT
7. NUNCA criar tabela de dados de cliente sem `conta_id` (multi-tenant);
   TODA query filtra pelo tenant da sessao

### Codigo
8. NUNCA duplicar logica de negocio — centralizar em `src/lib/actions/`
9. NUNCA criar endpoint/action sem validacao de entrada (Zod + regex)
10. NUNCA expor dados sem verificar sessao + permissao (RBAC) + tenant
11. NUNCA ignorar tratamento de erro em operacoes de banco
12. NUNCA commitar secrets, .env ou credenciais

### UI / Design System
13. NUNCA hardcodar cores — usar os tokens CSS de `docs/design-system.md`
14. NUNCA usar sombras — elevacao por cor de fundo + borda 1px (excecao: toasts)
15. NUNCA mostrar modulo que o papel nao pode ver — RBAC oculta, nao desabilita
16. NUNCA hardcodar nomes de etapas de funil/cobranca — vem do preset de nicho do tenant
17. Toda acao dispara toast; acao destrutiva exige digitar o nome para confirmar
18. UI 100% em pt-BR, sem jargao, botoes com verbos de acao; acessibilidade AA

### Estrutura
19. NUNCA criar arquivos na raiz — usar `src/`, `tests/`, `docs/`, `config/`, `scripts/`
20. NUNCA criar arquivo com mais de 500 linhas — quebrar em modulos
21. NUNCA criar documentacao a menos que explicitamente pedido
22. Regra de negocio nova -> registrar em `docs/regras-negocio.md`

## Soft Delete

```typescript
// CORRETO — delete logico
await db.update(tabela)
  .set({ is_deleted: true, deleted_at: new Date(), modified_by: userId })
  .where(eq(tabela.id, id));

// PROIBIDO — delete fisico
// await db.delete(tabela).where(eq(tabela.id, id));

// TODA query filtra deletados (e o tenant)
.where(and(eq(tabela.is_deleted, false), eq(tabela.conta_id, session.contaId)))
```

## Optimistic Locking

```typescript
const resultado = await db.update(tabela)
  .set({ ...dadosNovos, updated_at: new Date(), modified_by: userId })
  .where(and(
    eq(tabela.id, id),
    eq(tabela.updated_at, updatedAtOriginal),
    eq(tabela.is_deleted, false),
  ))
  .returning();

if (resultado.length === 0) {
  throw new Error('Registro alterado por outro usuario. Recarregue e tente novamente.');
}
```

## Template de Tabela (Drizzle, multi-tenant)

```typescript
import { pgTable, uuid, text, boolean, timestamp, index } from 'drizzle-orm/pg-core';
import { contas } from './contas';

export const exemplo = pgTable('exemplo', {
  id: uuid('id').primaryKey().defaultRandom(),
  conta_id: uuid('conta_id').notNull()
    .references(() => contas.id, { onDelete: 'restrict' }),
  // ... colunas de dominio ...
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
  deleted_at: timestamp('deleted_at'),
  is_deleted: boolean('is_deleted').notNull().default(false),
  modified_by: uuid('modified_by').notNull(),
}, (t) => [
  index('exemplo_conta_idx').on(t.conta_id),
  index('exemplo_is_deleted_idx').on(t.is_deleted),
]);
```

Template completo de server action: `templates/server-action.ts`.

## RBAC — 4 Personas (modulos OCULTOS, nunca desabilitados)

| Persona | Acesso |
|---------|--------|
| **Dono** | Tudo. Unico que APROVA criativos. |
| **Gestor** | Painel (sem Faturamento), Conversas (todas), Funil, Equipe, Agenda (todos), Criativos (sem Aprovar), Processos, Academy. SEM Vendas, Financeiro, Cobrancas, Anuncios, Configuracoes. |
| **Vendedor** | Painel pessoal, Conversas (so suas + nao atribuidas), Agenda (so a sua), Academy. |
| **Equipe Orbital** | App admin "Central Orbital" (sidebar propria). |

Matriz completa: `docs/rbac.md`.

```typescript
import { getSession, temPermissao } from '@/lib/auth';

export async function action() {
  const session = await getSession();
  if (!session) throw new Error('Nao autenticado');
  if (!temPermissao(session, 'criativos:aprovar')) throw new Error('Sem permissao');
  // toda query filtra session.contaId
}
```

## Docker

```yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_DB: orbital_dev
      POSTGRES_USER: dev
      POSTGRES_PASSWORD: dev
    ports:
      - "5434:5432"
```

## Comandos

```bash
docker compose up -d          # PostgreSQL 5434 + Redis 6380
npm install
npx drizzle-kit push
npm run dev
npm run build && npm test     # obrigatorio antes de commit
node scripts/check-compliance.mjs   # auditoria de conformidade
```

## Checklist Final

- [ ] Tabela nova tem `created_at`, `updated_at`, `deleted_at`, `is_deleted`, `modified_by`, `conta_id`?
- [ ] FK RESTRICT (nao CASCADE)? Query filtra `is_deleted` e tenant?
- [ ] Delete e logico? Update tem optimistic locking?
- [ ] Acao critica com confirmacao? Toast em toda acao?
- [ ] Entrada validada (Zod + regex)? Auditoria gravada? RBAC verificado?
- [ ] Cores via tokens? Sem sombras? Nichos nao hardcodados?
- [ ] Logica centralizada? Arquivo < 500 linhas? Nenhum secret?
- [ ] Build passa? Testes passam?
