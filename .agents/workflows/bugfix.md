# Workflow — corrigir bug no Orbital Hub

## 1. Ler antes de tocar

- `design_handoff/README.md` — handoff completo: tokens, telas, RBAC, nichos
- `docs/design-system.md` — tokens e componentes, fonte da verdade de UI
- `docs/rbac.md` — personas e matriz de permissões (**regra não negociável**)
- `docs/regras-negocio.md` — fluxos, nichos, coerência de dados
- `docs/components.md` — padrão de componentes (colocation, server/client)
- O arquivo real que você vai alterar

## 2. Localizar a camada

| Sintoma | Comece por |
| :--- | :--- |
| Cliente vê dado de outra conta | filtro de `conta_id` — **incidente**, é o pior defeito do projeto |
| Usuário vê módulo que não devia | `docs/rbac.md`; o módulo tem que ser **oculto**, não desabilitado |
| Criativo aprovado por quem não é Dono | verificação de papel na server action |
| Nome de etapa errado para o cliente | preset de nicho — não pode estar hardcoded |
| Registro sumiu | soft delete: a query filtrou `is_deleted = false`? |
| Edição sobrescrita | optimistic locking por `updated_at` |
| Cor, sombra ou radius fora do padrão | `docs/design-system.md` — tokens exatos |
| Números divergentes entre telas | os mocks são coerentes de propósito; alguém inventou um número solto |

## 3. Diagnosticar sem escrever

Reproduza e leia o estado antes de editar. Confira a trilha de auditoria: quem fez, o quê, quando.
Se for escrever script de diagnóstico, ele tem que percorrer **o mesmo caminho do código de
produção** — script que testa por fora mente.

## 4. Corrigir a causa, não o sintoma

Antes de editar, `grep` por **todos os chamadores** da função que você vai tocar. A guarda certa
fica na função compartilhada, não em cada chamador — senão o bug continua vivo nos irmãos.

## 5. Provar

```bash
npm run typecheck
npm test
npm run compliance
```

## 6. Reportar

Sintoma × causa raiz · arquivos lidos e alterados · invariantes tocados · saída dos comandos acima ·
risco residual.
