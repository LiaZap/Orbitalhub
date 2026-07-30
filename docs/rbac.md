# RBAC — Orbital Hub

**Regra nao negociavel**: modulos sao OCULTOS por papel, nunca desabilitados.
Um Vendedor nao ve o item "Financeiro" acinzentado — ele simplesmente nao existe
na sidebar dele. A verificacao acontece em DOIS niveis: UI (esconde) e server
action (bloqueia). UI esconder nao e seguranca — toda action revalida.

## Personas

Personas de referencia do prototipo (conta de exemplo "Merlos Store"):

| Persona | Papel | Exemplo |
|---------|-------|---------|
| **Dono** | `dono` | Joao |
| **Gestor** | `gestor` | Paula |
| **Vendedor** | `vendedor` | Maria |
| **Equipe Orbital** | `orbital` | Lucas |

## Matriz de Acesso (visao cliente)

| Modulo | Dono | Gestor | Vendedor |
|--------|------|--------|----------|
| Painel | total (com Faturamento, seletor de layout) | sem Faturamento (4o KPI vira "1a resposta do time"), sem seletor de layout | pessoal (so seus numeros) |
| Conversas | todas | todas | so as suas + nao atribuidas (filtro padrao "Minhas") |
| Criativos | ve + **APROVA** (unico) | ve, comenta, solicita ajustes — SEM botao Aprovar | — |
| Funil (CRM) | total | total | — |
| Cobrancas/Orcamentos | total | — | — |
| Anuncios | total | — | — |
| Vendas & E-commerce | total | — | — |
| Financeiro | total | — | — |
| Equipe & Desempenho | total | total | — |
| Agenda | de todos (filtro por pessoa) | de todos (filtro por pessoa) | so a sua (sem filtro por pessoa) |
| Processos | total | total | — |
| Academy | total | total | total |
| Configuracoes | total | — | — |
| Seletor de conta (topbar) | sim | — | — |

## Equipe Orbital (Lucas)

Nao usa o portal do cliente: troca para o app admin **Central Orbital**
(sidebar propria "Orbital HQ"): Visao geral, Funil da agencia, Contas de
clientes, Criativos (mesmo board do cliente — envia para aprovacao), Planos,
Faturamento, Demandas, Gestao do HUB.

"Acessar conta" na Central Orbital entra na conta do cliente COMO Dono,
com o preset de nicho da conta. Registrar na auditoria que o acesso foi
da equipe Orbital.

## Papeis Customizados

Em Configuracoes > Usuarios & Permissoes o Dono pode criar papeis com matriz
**Ver/Criar/Editar/Excluir x 8 modulos** + presets. Exclusao de usuario exige
digitar o nome + transferencia de registros. Toda mudanca de permissao entra
no log de auditoria.

## Implementacao

```typescript
// src/lib/auth/permissoes.ts — fonte unica da matriz
export type Permissao = `${Modulo}:${'ver' | 'criar' | 'editar' | 'excluir' | 'aprovar'}`;

// Toda server action:
const session = await getSession();
if (!session) throw new Error('Nao autenticado');
if (!temPermissao(session, 'criativos:aprovar')) throw new Error('Sem permissao');
// e TODA query filtra session.contaId (tenant)
```

- A matriz vive em UM arquivo (`src/lib/auth/permissoes.ts`) — sidebar, telas
  e actions consomem a mesma fonte (SOLID-S)
- O segmented "VER COMO" da topbar e recurso de DEMO do prototipo para validar
  RBAC — em producao, papel vem da sessao
- Testes obrigatorios: cada papel negado no que nao pode; Gestor sem aprovar
  criativo; Vendedor sem ver conversa alheia; tenant A sem ver dados do tenant B
