# Regras do workspace — Orbital Hub

Regras para o agente do Antigravity / Codex neste repositório. **A fonte completa é o
[AGENTS.md](../../AGENTS.md) e o [CLAUDE.md](../../CLAUDE.md) na raiz** — este arquivo é o resumo
operacional, não um segundo conjunto de regras. Se divergirem, vale a raiz.

## Contexto

Portal white-label de gestão que a Agência Orbital oferece aos clientes: dashboard, atendimento WhatsApp, aprovação de criativos, CRM/funil, cobranças, e-commerce multi-marketplace, financeiro multi-loja, equipe, agenda, processos, Academy e configurações com RBAC — mais o painel admin da agência (Central Orbital).

Next.js App Router · TypeScript strict · **Drizzle + PostgreSQL** · Tailwind + shadcn/ui + lucide-react (stroke 1.5) + Recharts · Space Grotesk (display) + Inter (corpo) · BullMQ (worker).

## Ordem de leitura

1. `design_handoff/README.md` — handoff completo: tokens, telas, RBAC, nichos
2. `docs/design-system.md` — tokens e componentes, fonte da verdade de UI
3. `docs/rbac.md` — personas e matriz de permissões (**regra não negociável**)
4. `docs/regras-negocio.md` — fluxos, nichos, coerência de dados
5. `docs/components.md` — padrão de componentes (colocation, server/client)
6. O arquivo real que você vai alterar

## Invariantes

1. **Multi-tenant: toda tabela de dado de cliente tem `conta_id` e TODA query filtra pelo tenant da sessão.** Vazamento entre contas é o bug mais grave possível neste projeto
2. **Toda server action verifica sessão + permissão + tenant ANTES de qualquer query**
3. **Módulos são OCULTOS por papel, nunca desabilitados** — 4 personas: Dono, Gestor, Vendedor, Equipe Orbital
4. **Só o Dono aprova criativos**, e a aprovação gera log "Aprovado por {nome} em {data}" + auditoria
5. **Drizzle + PostgreSQL, delete lógico, 5 colunas de auditoria, FK `onDelete: restrict`, optimistic locking** — o pacote inteiro da base
6. **Nichos são configuração por conta** — 8 presets renomeiam funil, etapas, cobranças e placeholders. **Nunca hardcodar nome de etapa**
7. **Nunca hardcodar hex fora dos tokens** — dois temas (escuro padrão e claro)
8. **Sem sombras** — elevação por cor de fundo + borda 1px `--border` (exceções: toasts e popover de pin)
9. **Gradiente de marca no máximo UMA vez por tela**; o anel orbital é o único ornamento temático
10. **Toda ação dispara toast**; ação destrutiva pede o nome digitado + opção de transferência
11. **Números dos mocks são coerentes entre telas** (leads 342, faturamento 86.320 = soma das lojas). Mocks tipados e centralizados — nunca inventar número solto
12. **UI 100% pt-BR**, sem jargão técnico, botões com verbo de ação; acessibilidade AA, `prefers-reduced-motion`, hit target mobile ≥ 44px

## Proibido

- Query de dado de cliente sem filtro de `conta_id`
- Server action que consulta antes de verificar sessão + permissão + tenant
- Desabilitar módulo em vez de ocultar
- Permitir aprovação de criativo a qualquer papel que não seja Dono
- Prisma, SQLite, delete físico, FK em cascade
- Hardcodar nome de etapa de funil (é preset por nicho)
- Hex fora dos tokens, sombra, mais de um gradiente de marca por tela
- Inventar número em mock — eles são coerentes entre telas de propósito

## Comandos

`npm run dev` · `npm run build` · `npm run typecheck` · `npm test` · `npm run compliance` · `npm run mapa` · `npm run worker` · `npm run db:generate` · `npm run db:migrate` · `npm run db:studio`

## Atenção

O protótipo `design_handoff/Orbital Hub.dc.html` é a **referência visual final** — toda tela deve ser recriada pixel-perfect a partir dele. E backend externo (WhatsApp API, Meta Ads, Bling) ainda é mock: crie interface e service com a assinatura definitiva, para a troca depois ser só de implementação.
