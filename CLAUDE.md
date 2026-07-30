# Orbital Hub - Instrucoes para Agentes IA (Claude Code)

Portal white-label de gestao que a Agencia Orbital oferece aos clientes.
Centraliza: dashboard, atendimento WhatsApp, aprovacao de criativos, CRM/funil,
cobrancas, e-commerce multi-marketplace, financeiro multi-loja, equipe, agenda,
processos, Academy, configuracoes com RBAC — mais o painel admin da agencia
(Central Orbital).

## Leitura Obrigatoria (nesta ordem)

1. `design_handoff/README.md` — handoff completo: tokens, telas, RBAC, nichos
2. `docs/design-system.md` — tokens e componentes (fonte da verdade de UI)
3. `docs/rbac.md` — personas e matriz de permissoes (regra nao negociavel)
4. `docs/regras-negocio.md` — fluxos, nichos, coerencia de dados
5. `docs/components.md` — padrao de componentes (colocation, server/client)

O prototipo hi-fi `design_handoff/Orbital Hub.dc.html` e a referencia visual
FINAL. Toda tela deve ser recriada pixel-perfect a partir dele.

## Stack Obrigatoria

- **Linguagem**: TypeScript (strict mode)
- **Framework**: Next.js App Router (server-side nativo)
- **UI**: Tailwind CSS + shadcn/ui + lucide-react (stroke 1.5) + Recharts
- **Fontes**: Space Grotesk (display) + Inter (corpo)
- **ORM**: Drizzle ORM — NUNCA Prisma
- **Banco**: PostgreSQL 16 via Docker (`docker compose up -d`, porta 5434)
- **Fila**: BullMQ + Redis (porta 6380) para jobs longos (lembretes WhatsApp, PDFs)
- **Principios**: SOLID (alta coesao, baixo acoplamento)

## Ferramentas da Base (para a IA)

| Recurso | Para que | Como |
|---------|----------|------|
| `scripts/check-compliance.mjs` | Audita violacoes (Prisma, SQLite, delete fisico, tabela sem auditoria, >500 linhas, secrets) | `node scripts/check-compliance.mjs` |
| `scripts/project-map.mjs` | Mapa do projeto (tabelas, rotas, actions) | `node scripts/project-map.mjs` |
| `scripts/docs-check.mjs` | Drift entre codigo e docs | `node scripts/docs-check.mjs` |
| Hooks (`.claude/hooks/`) | BLOQUEIAM gravacao que viola as regras | automatico (Pre/PostToolUse) |
| Skills `/criar-tela`, `/criar-tabela`, `/criar-crud`, `/criar-componente`, `/repo-docs-sync` | Workflows guiados que ja seguem todas as regras | invocar a skill |
| `templates/` | Arquivos-ouro (schema, action, componente, teste) | copiar e ajustar |

Fluxo: `project-map` (orientar) -> skill correspondente -> `check-compliance`
(validar) -> `docs/definition-of-done.md`.

## Regras Absolutas de Banco de Dados

- NUNCA SQLite (nem dev, nem teste) — sempre PostgreSQL identico a producao
- NUNCA Prisma — sempre Drizzle
- NUNCA DELETE fisico — todo delete e logico (soft delete)
- TODA tabela tem as 5 colunas de auditoria:
  ```
  created_at  TIMESTAMP NOT NULL DEFAULT now()
  updated_at  TIMESTAMP NOT NULL DEFAULT now()
  deleted_at  TIMESTAMP NULL
  is_deleted  BOOLEAN   NOT NULL DEFAULT false
  modified_by UUID      NOT NULL
  ```
- FK sempre com `onDelete: "restrict"` — nunca CASCADE em dado critico
- Toda query filtra `is_deleted = false`
- UPDATE com optimistic locking (WHERE compara `updated_at`; 0 linhas = conflito)
- Nomenclatura hierarquica: `contas` -> `contas_usuarios` -> `contas_usuarios_permissoes`
- **Multi-tenant**: toda tabela de dados de cliente tem `conta_id` (FK para
  `contas`) e TODA query filtra pelo tenant da sessao. Vazamento entre contas
  e o bug mais grave possivel neste projeto.

Exemplos de codigo (soft delete, locking, action padrao): ver `AGENTS.md` e
`templates/server-action.ts`.

## RBAC (regra nao negociavel)

Modulos OCULTOS por papel, nunca desabilitados. 4 personas:

- **Dono**: tudo; unico que APROVA criativos
- **Gestor**: sem Vendas, Financeiro, Cobrancas, Anuncios, Configuracoes;
  ve Painel sem Faturamento; Criativos sem botao Aprovar
- **Vendedor**: Painel pessoal, so as proprias conversas + nao atribuidas,
  so a propria agenda, Academy
- **Equipe Orbital**: app admin "Central Orbital" (sidebar propria)

Matriz completa em `docs/rbac.md`. Toda server action verifica sessao +
permissao + tenant ANTES de qualquer query.

## Design System (invariantes de UI)

- Tokens de cor como CSS variables — valores EXATOS de `docs/design-system.md`
  (dois temas: escuro padrao e claro). NUNCA hardcodar hex fora dos tokens.
- **Sem sombras** — elevacao por cor de fundo + borda 1px `--border`
  (excecoes: toasts e popover de pin)
- Radius: 12px cards, 8px botoes/inputs, 999px pills, 16px modais
- Grid de 8px; foco de teclado `outline: 2px solid #4DD6E8; offset 2px`
- Gradiente de marca (azul->ciano) no maximo UMA vez por tela
- Anel orbital: unico ornamento tematico (avatar sidebar, aneis de progresso, selos)
- Toda acao dispara toast (canto superior direito, 3.8s)
- Acoes destrutivas: confirmacao digitando o nome + opcao de transferencia
- UI 100% em pt-BR, sem jargao tecnico, botoes com verbos de acao
- Acessibilidade AA, `prefers-reduced-motion`, hit targets mobile >= 44px

## Regras de Negocio Criticas

- **Nichos (white-label profundo)**: preset por tenant renomeia funil, etapas,
  modulo de cobrancas e placeholders. 8 presets. Implementar como configuracao
  por conta — NUNCA hardcodar nomes de etapas. Ver `docs/regras-negocio.md`.
- **Coerencia de dados**: os numeros dos mocks sao coerentes entre telas
  (leads 342, faturamento 86.320 = soma das lojas, comissoes derivadas das
  vendas). Mocks tipados centralizados — nunca inventar numeros soltos.
- **Fluxo de criativos**: agencia envia -> cliente aprova (so Dono) ->
  log "Aprovado por {nome} em {data}" -> auditoria completa.
- Backend externo (WhatsApp API, Meta Ads, Bling) fica para depois: criar
  interfaces/services mockados com a mesma assinatura.

## Estrutura de Pastas

```
Orbital hub/
  CLAUDE.md                # Este arquivo
  AGENTS.md                # Instrucoes universais (Codex, Cursor, Copilot)
  Agente.md                # Regras de comportamento dos agentes
  docker-compose.yml       # PostgreSQL 16 (5434) + Redis (6380)
  design_handoff/          # Prototipo hi-fi + README de handoff + assets
  .claude/
    settings.json          # Hooks de enforcement
    hooks/                 # pre-write-guard / post-write-check
    skills/                # criar-tela, criar-tabela, criar-crud,
                           # criar-componente, repo-docs-sync
  templates/               # Arquivos-ouro
  scripts/                 # check-compliance, project-map, docs-check
  docs/
    design-system.md       # Tokens + componentes (fonte da verdade de UI)
    rbac.md                # Personas e matriz de permissoes
    regras-negocio.md      # Fluxos, nichos, coerencia de dados
    components.md          # Padrao de componentes
    definition-of-done.md  # Checklist final
    git-commits.md         # Conventional Commits
    adr/                   # Architecture Decision Records
  src/
    app/                   # App Router (rotas do portal + /central)
    components/ui/         # Primitivos (shadcn customizado com tokens)
    lib/
      db/schema/           # Schemas Drizzle
      db/migrations/
      actions/             # Server Actions centralizadas
      validators/          # Zod + regex
      auth/                # Sessao, RBAC, tenant
      audit/               # Trilha de auditoria
      nichos/              # Presets de segmento por tenant
      mocks/               # Dados de exemplo tipados (coerencia preservada)
    types/
  tests/
  config/
```

## Ordem de Implementacao

1. Design system (tokens + componentes base) + shell (sidebar RBAC, topbar, temas, toasts)
2. Painel (layouts A/B/C) — define o padrao do resto
3. Conversas -> Criativos -> Funil/Cobrancas (com nichos)
4. Equipe, Agenda -> Vendas, Financeiro -> Anuncios, Processos, Academy, Configuracoes
5. Login + mobile -> Central Orbital

Nao avancar para telas antes de validar o shell no browser.

## Git Flow

- `develop` -> deploy HML; `master` -> deploy PRD
- NUNCA commitar direto na `master`; merge so apos validacao em HML
- Conventional Commits (`docs/git-commits.md`)
- Backup do banco ANTES de deploy PRD (`pg_dump --no-owner --no-acl --clean --if-exists`)

## Build e Teste

```bash
npm run build && npm test
```

- SEMPRE rodar testes apos alteracoes; build verde antes de commit
- Arquivos com no maximo 500 linhas
- NUNCA criar arquivos na raiz — usar `src/`, `tests/`, `docs/`, `config/`, `scripts/`
- NUNCA commitar secrets ou .env
