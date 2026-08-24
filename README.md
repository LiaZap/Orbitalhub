# Orbital Hub

Portal white-label de gestão que a **Agência Orbital** oferece aos clientes. Centraliza dashboard,
atendimento WhatsApp, aprovação de criativos, CRM/funil, cobranças, e-commerce multi-marketplace,
financeiro multi-loja, equipe, agenda, processos e Academy — mais o painel admin da agência
(**Central Orbital**).

## Stack

Next.js App Router · TypeScript strict · **Drizzle ORM + PostgreSQL** · Tailwind + shadcn/ui +
lucide-react (stroke 1.5) + Recharts · Space Grotesk (display) + Inter (corpo) · BullMQ (worker) ·
Vitest.

Segue as regras absolutas da estrutura base: Drizzle (nunca Prisma), PostgreSQL (nunca SQLite),
soft delete, 5 colunas de auditoria, FK `onDelete: restrict`, optimistic locking.

## Setup

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run dev                   # http://localhost:3000
npm run worker                # em outro terminal
```

## Comandos

```bash
npm run dev
npm run build
npm run typecheck
npm test                      # vitest
npm run compliance            # auditor da estrutura base
npm run mapa                  # inventario do projeto
npm run worker                # fila BullMQ
npm run db:generate
npm run db:migrate
npm run db:studio
```

## As quatro personas (RBAC — regra não negociável)

Módulos são **ocultos** por papel, nunca desabilitados:

| Papel | Vê |
|---|---|
| **Dono** | tudo; é o **único que aprova criativos** |
| **Gestor** | sem Vendas, Financeiro, Cobranças, Anúncios e Configurações; Painel sem Faturamento; Criativos sem o botão Aprovar |
| **Vendedor** | painel pessoal, só as próprias conversas e as não atribuídas, só a própria agenda, Academy |
| **Equipe Orbital** | a Central Orbital (sidebar própria) |

Matriz completa em [docs/rbac.md](docs/rbac.md).

## Nichos (white-label profundo)

São **8 presets** por tenant que renomeiam funil, etapas, módulo de cobranças e placeholders. É
configuração por conta — **nunca hardcodar nome de etapa**. Ver [docs/regras-negocio.md](docs/regras-negocio.md).

## Design

`design_handoff/Orbital Hub.dc.html` é o protótipo **hi-fi** e a referência visual **final** — toda
tela deve ser recriada pixel-perfect a partir dele. Tokens e componentes em
[docs/design-system.md](docs/design-system.md).

## Documentação

| Documento | Conteúdo |
|---|---|
| [design_handoff/README.md](design_handoff/README.md) | Handoff completo: tokens, telas, RBAC, nichos |
| [docs/design-system.md](docs/design-system.md) | Tokens e componentes — fonte da verdade de UI |
| [docs/rbac.md](docs/rbac.md) | Personas e matriz de permissões |
| [docs/regras-negocio.md](docs/regras-negocio.md) | Fluxos, nichos, coerência de dados |
| [docs/components.md](docs/components.md) | Padrão de componentes (colocation, server/client) |
| [docs/front.md](docs/front.md) · [docs/back.md](docs/back.md) · [docs/oauth.md](docs/oauth.md) | Camadas e autenticação |
| [docs/definition-of-done.md](docs/definition-of-done.md) · [docs/git-commits.md](docs/git-commits.md) | Checklist final e commits |
| [docs/adr/](docs/adr/) | Decisões de arquitetura |
| [docs/skills-recomendadas.md](docs/skills-recomendadas.md) | Skills sugeridas para o projeto |
| [COMO_USAR_NO_CLAUDE_CODE.md](COMO_USAR_NO_CLAUDE_CODE.md) | Como operar o projeto no Claude Code |

### Para agentes de IA

| Arquivo | Para quem |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Claude Code |
| [AGENTS.md](AGENTS.md) | Codex, Cursor, Copilot e agentes genéricos |
| [.agents/rules/orbital-hub.md](.agents/rules/orbital-hub.md) | Antigravity — regras do workspace |
| [.agents/workflows/bugfix.md](.agents/workflows/bugfix.md) · [.agents/workflows/feature.md](.agents/workflows/feature.md) | Passo a passo por tipo de tarefa |
| `.claude/skills/` | 49 skills, incluindo `/criar-tabela`, `/criar-crud`, `/criar-tela`, `/repo-docs-sync` e `/how-to-use-guide` |

**Vazamento entre contas é o bug mais grave possível neste projeto.** Toda tabela de dado de cliente
tem `conta_id`, e toda server action verifica sessão + permissão + tenant **antes** de qualquer query.
