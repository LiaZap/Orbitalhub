# Como implementar o Orbital Hub no Claude Code

## Preparação (5 min)
1. Crie a pasta do projeto e coloque este pacote dentro dela:
   ```
   mkdir orbital-hub && cd orbital-hub
   # copie a pasta design_handoff_orbital_hub/ para cá
   claude
   ```
2. Stack recomendada (se ainda não existe codebase): **Next.js + TypeScript + Tailwind + shadcn/ui + lucide-react + Recharts**. Se já existe codebase, abra o Claude Code na raiz dele e ele usará os padrões existentes.

## Prompt inicial (cole no Claude Code)
```
Leia design_handoff_orbital_hub/README.md por completo e abra o protótipo
design_handoff_orbital_hub/"Orbital Hub.dc.html" como referência de design.

Este HTML é um protótipo hi-fi: recrie-o pixel-perfect neste projeto
(Next.js + TypeScript + Tailwind + shadcn/ui + lucide-react + Recharts).

Antes de escrever telas:
1. Crie o design system primeiro: tokens de cor dos DOIS temas (escuro padrão
   e claro) como CSS variables exatamente com os valores do README, fontes
   Space Grotesk + Inter, e os componentes base: Botão (primário/secundário/
   fantasma/destrutivo, foco ciano 2px), Card de KPI, Badge/Pill translúcido,
   Tabela ordenável, Input/Select/Textarea, Modal, Toast, Kanban com drag,
   Anel Orbital (avatar com borda gradiente + anel de progresso SVG),
   Skeleton. Nada de sombras — elevação por cor de fundo + borda 1px.
2. Monte o shell: sidebar 236px colapsável com RBAC (módulos OCULTOS por
   papel, nunca desabilitados) + topbar. As 4 personas (Dono, Gestor,
   Vendedor, Orbital) e a conta ativa devem vir de um contexto/tenant.
3. Implemente o sistema de nichos como configuração por tenant (objeto
   NICHOS do protótipo): renomeia funil, etapas, módulo de cobranças e
   placeholders.
4. Todos os dados de exemplo devem vir de mocks tipados que preservem a
   coerência do README (leads 342, faturamento 86.320, comissões da folha
   derivadas das vendas da Equipe etc.).

Idioma da UI: português do Brasil, sem jargão técnico, botões com verbos
de ação. Toda ação dispara toast. Acessibilidade AA, foco visível,
prefers-reduced-motion.

Comece por: tokens + componentes base + shell com navegação e personas.
Não avance para as telas antes de eu validar o shell.
```

## Ordem de implementação (peça uma etapa por vez e valide no browser)
1. Design system + shell (sidebar RBAC, topbar, temas, toasts)
2. Painel (layouts A/B/C) — define o padrão do resto
3. Conversas (3 colunas + QR)
4. Criativos (kanban + modal de revisão com pins e fluxo de aprovação)
5. Funil (CRM) + Cobranças (com nichos funcionando)
6. Equipe & Desempenho, Agenda & Lembretes
7. Vendas, Financeiro (multi-loja, folha/comissões)
8. Anúncios, Processos, Academy, Configurações (RBAC matrix + integrações)
9. Login + responsivo mobile (bottom-nav 5 itens)
10. Central Orbital (admin: contas, planos, faturamento, demandas, criativos, HUB)

## Prompts úteis durante o processo
- Fidelidade: "Compare sua tela X com a mesma tela do protótipo HTML e liste
  as diferenças de espaçamento, cor e tipografia; corrija todas."
- Comportamento: "No protótipo, ao aprovar um criativo o card move para
  Aprovado, um log 'Aprovado por {nome} em {data}' entra nos comentários e
  um toast confirma. Reproduza exatamente."
- Consistência: "Verifique se os números continuam coerentes entre telas
  conforme a seção 'Coerência de dados' do README."

## Dicas
- O protótipo abre direto no navegador — deixe-o aberto lado a lado e tire
  screenshots das telas para colar no Claude Code quando algo divergir
  (ele compara imagem × implementação muito bem).
- A classe `Component` dentro do HTML contém todos os dados de exemplo e
  handlers — mande o Claude Code lê-la para extrair o modelo de dados.
- Valide o RBAC trocando de persona: o Gestor não pode ver Financeiro nem
  aprovar criativos; o Vendedor só vê as próprias conversas.
- Backend real (WhatsApp API, Meta Ads, Bling etc.) fica para depois:
  peça interfaces/services mockados com a mesma assinatura para trocar
  a implementação sem tocar na UI.
