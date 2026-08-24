# Workflow — nova funcionalidade no Orbital Hub

## 1. Ler antes de projetar

- `design_handoff/README.md` — handoff completo: tokens, telas, RBAC, nichos
- `docs/design-system.md` — tokens e componentes, fonte da verdade de UI
- `docs/rbac.md` — personas e matriz de permissões (**regra não negociável**)
- `docs/regras-negocio.md` — fluxos, nichos, coerência de dados
- `docs/components.md` — padrão de componentes (colocation, server/client)
- O arquivo real que você vai alterar

A funcionalidade pode já existir com outro nome — confira a documentação antes de escrever.

## 2. Decidir onde mora

| Tipo de mudança | Onde |
| :--- | :--- |
| Regra de negócio | `docs/regras-negocio.md` primeiro, depois `src/lib/` |
| Permissão | `docs/rbac.md` + verificação na server action |
| Tabela ou coluna | schema Drizzle com as 5 colunas de auditoria + `conta_id` + `/criar-tabela` |
| Escrita no banco | server action seguindo `templates/server-action.ts` |
| Tela | `/criar-tela` a partir do protótipo `design_handoff/Orbital Hub.dc.html` |
| Componente | `docs/components.md` (colocation, server/client) |
| Integração externa (WhatsApp, Meta Ads, Bling) | interface/service **mockado com a mesma assinatura** — o backend real fica para depois |
| Trabalho assíncrono | `src/lib/queues/` + `npm run worker` |

Regra de negócio fica em **um** lugar e é consumida por todas as telas. Se você está copiando a
mesma lógica para um segundo arquivo, pare.

## 3. Implementar respeitando os invariantes

Os da seção "Invariantes" em [../rules/orbital-hub.md](../rules/orbital-hub.md) valem todos. Em especial:

- **Multi-tenant: toda tabela de dado de cliente tem `conta_id` e TODA query filtra pelo tenant da sessão.** Vazamento entre contas é o bug mais grave possível neste projeto
- **Toda server action verifica sessão + permissão + tenant ANTES de qualquer query**
- **Módulos são OCULTOS por papel, nunca desabilitados** — 4 personas: Dono, Gestor, Vendedor, Equipe Orbital
- **Só o Dono aprova criativos**, e a aprovação gera log "Aprovado por {nome} em {data}" + auditoria

## 4. Testar

```bash
npm run typecheck
npm test
npm run compliance
```

## 5. Documentar na mesma alteração

- Módulo, integração ou invariante novo → a doc de arquitetura do projeto
- Invariante que os agentes precisam respeitar → `AGENTS.md` **e** `CLAUDE.md` (os dois)
- Decisão de arquitetura → ADR, se o projeto tiver `docs/adr/`

## 6. Reportar

Arquivos criados/alterados · invariantes tocados · saída dos comandos acima · docs atualizados ·
o que ficou fora do escopo.
