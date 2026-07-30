---
name: criar-tela
description: >-
  Implementa uma tela do Orbital Hub pixel-perfect a partir do prototipo
  hi-fi (design_handoff/Orbital Hub.dc.html), respeitando design system,
  RBAC, nichos e coerencia de dados. Use quando o usuario pedir para criar,
  implementar ou recriar uma tela/pagina do portal (Painel, Conversas,
  Criativos, Funil, Financeiro, Agenda, Central Orbital etc.).
---

# Criar Tela (pixel-perfect do prototipo)

## Pre-requisitos

- Design system pronto (`src/components/ui/` com tokens) — se nao existir,
  criar PRIMEIRO seguindo `docs/design-system.md`
- Shell pronto (sidebar RBAC + topbar) antes de qualquer tela interna

## Passos

1. **Leia a referencia da tela**:
   - Secao correspondente em `design_handoff/README.md` (specs exatas)
   - Trecho do prototipo `design_handoff/Orbital Hub.dc.html` — o markup em
     `<x-dc>` e o template; a classe `Component` no `<script>` tem os dados
     de exemplo, estados e handlers (use como modelo de dados)
   - `docs/rbac.md`: o que cada persona ve NESTA tela
   - `docs/regras-negocio.md`: invariantes da tela (nichos, coerencia)

2. **Modele os dados**: extraia da classe `Component` os tipos e crie/reuse
   mocks tipados em `src/lib/mocks/` preservando a coerencia (leads 342,
   faturamento 86.320 etc. — ver docs/regras-negocio.md secao 4).

3. **Estruture a rota**: `src/app/<rota>/page.tsx` (server: sessao, RBAC,
   dados) + `_components/` (client so quando precisa de estado/eventos).
   Textos de etapas/modulos vem do preset de nicho do tenant — NUNCA
   hardcodar.

4. **Implemente com os componentes base** (`src/components/ui/`) e tokens.
   Proibido: hex hardcodado, sombras, gradiente de marca mais de 1x.

5. **RBAC**: renderize condicionalmente por permissao (modulo/acao OCULTOS,
   nunca desabilitados). Server action revalida tudo.

6. **Interacoes**: toda acao dispara toast; kanban com drag & drop nativo;
   acao critica com ModalConfirmacaoBlock; destrutiva exige digitar o nome.

7. **Valide a fidelidade** (obrigatorio antes de concluir):
   - Abra a tela implementada e o prototipo lado a lado no browser
   - Compare espacamento, cor, tipografia, estados — liste e corrija TODAS
     as diferencas
   - Teste nos DOIS temas (escuro padrao e claro)
   - Troque de persona e confirme o RBAC (Gestor sem Aprovar, Vendedor so
     as proprias conversas...)
   - Checklist de fidelidade em `docs/design-system.md` secao 8

8. **Rode** `node scripts/check-compliance.mjs` e `npm run build && npm test`.

## Checklist

- [ ] Specs lidas do handoff (nao de memoria)?
- [ ] Dados derivados da classe Component com coerencia preservada?
- [ ] Server component por padrao; client so onde precisa?
- [ ] Zero hex hardcodado; zero sombra; tokens dos DOIS temas?
- [ ] Nichos vindos do tenant (nada hardcodado)?
- [ ] RBAC oculta modulos/acoes + revalida na action?
- [ ] Toast em toda acao; 4 estados tratados (carregando/vazio/erro/sucesso)?
- [ ] Comparacao lado a lado com o prototipo feita e diferencas corrigidas?
- [ ] Acessibilidade AA, foco ciano, prefers-reduced-motion, mobile >= 44px?
