# Handoff: Orbital Hub · Portal white-label de gestão para clientes de agência

## Overview
O **Orbital Hub** é a plataforma que a Agência Orbital oferece aos seus clientes (white-label). Centraliza: dashboard de resultados, atendimento via WhatsApp, aprovação de criativos, CRM/funil, cobranças/orçamentos, e-commerce multi-marketplace, financeiro multi-loja, equipe & desempenho, agenda com lembretes, processos, treinamento (Academy), configurações com RBAC/integrações — mais um painel de administração da própria agência (Central Orbital) com gestão de contas, planos SaaS, faturamento e produção de criativos.

Conceito de marca: "centro de controle de missão" espacial, sóbrio. A empresa do cliente é o centro da órbita. Único ornamento temático: o **anel orbital** (arco fino azul→ciano) usado no avatar da sidebar, nos anéis de progresso e como selo.

## About the Design Files
Os arquivos deste pacote são **referências de design construídas em HTML** (protótipo interativo) — mostram aparência e comportamento pretendidos, **não são código de produção**. A tarefa é **recriar estas telas no ambiente do codebase de destino** (React/Next, Vue, etc.) usando os padrões e bibliotecas existentes do projeto; se ainda não existe codebase, escolha o framework mais adequado (sugerido: React + TypeScript) e implemente lá.

- `Orbital Hub.dc.html` — protótipo completo (todas as telas, personas e interações). O markup entre `<x-dc>...</x-dc>` é o template; a classe `Component` no `<script>` contém dados de exemplo, estados e handlers. Todos os estilos são inline + tokens CSS.
- `assets/orbital-mark-light.png` / `assets/orbital-mark-dark.png` — marca Orbital (anel) para fundo escuro/claro.
- `assets/orbital-logo-light.png` — logo completo claro.

## Fidelity
**High-fidelity (hifi).** Cores, tipografia, espaçamentos, raios, estados e microcopy são finais. Recriar pixel-perfect com os componentes do codebase de destino. Os dados são de exemplo (conta fictícia "Merlos Store"), mas os NÚMEROS SÃO COERENTES ENTRE TELAS (ver "Coerência de dados") e essa coerência deve ser preservada em demos.

## Design Tokens

### Cores (temas via CSS custom properties)
Tema ESCURO (padrão) / CLARO:
- `--bg-deep`: `#0B0E1A` / `#F7F8FC` — fundo principal
- `--bg-surface`: `#141829` / `#FFFFFF` — cards, sidebar, tabelas
- `--bg-elevated`: `#1D2338` / `#ECEEF7` — modais, hovers, balões recebidos
- `--text-primary`: `#EDEFF7` / `#1A1F36`
- `--text-soft`: `#C9CDE0` / `#3E4560` — parágrafos
- `--text-muted`: `#8A91B4` / `#667097` — labels, legendas
- `--text-faint`: `#5A6080` / `#9AA1C0` — placeholders
- `--violet-soft` (acento suave do primário): `#8FB0F5` / `#1F4FBF`
- `--bubble-out` (balão enviado, avatar-chip): `#1B2C55` / `#DEE7FB`
- `--border`: `rgba(255,255,255,0.06)` / `rgba(20,26,58,0.08)`; variações `--border-2` (0.08/0.1), `--border-3` (0.12/0.15), `--border-4` (0.18/0.22)
- `--hairline`: `rgba(255,255,255,0.05)` / `rgba(20,26,58,0.06)`; `--hairline-faint` (0.03/0.04) — grid lines de gráfico e divisores de linha
- `--kanban-col`: `rgba(20,24,41,0.5)` / `rgba(20,26,58,0.045)` — fundo de coluna kanban

Cores fixas (iguais nos dois temas):
- **Primário (azul royal da logo)**: `#2E6BE6` (hover `#4A80EB`) — botões primários, links, item ativo, linhas de gráfico
- Acento secundário ciano: `#4DD6E8` — gradientes, focos, gráficos, badges informativos
- Sucesso: `#3ECF8E` (texto sobre verde: `#06261A`) · Atenção/pendente: `#F5B84D` · Erro/negativo: `#F06A6A`
- Gradiente de marca (UM uso por tela): `linear-gradient(135deg,#2E6BE6,#4DD6E8)` — anel orbital, barras de progresso
- Gradiente do número de Faturamento no Painel: `linear-gradient(135deg,#3ECF8E,#4DD6E8)` com background-clip:text
- Ouro do 1º lugar do ranking: `linear-gradient(135deg,#F5B84D,#F0D48A)` (anel de 1.5px no avatar)
- Badges translúcidos: cor do texto + mesma cor a ~10–15% de alfa como fundo (padrão `cor` + `cor+'1F'`)

### Tipografia
- Display/títulos: **Space Grotesk** 700/500 (Google Fonts)
- Corpo/UI: **Inter** 400/500/600
- Números/tabelas: Inter com `font-variant-numeric: tabular-nums`
- Escala: 32px título de página · 26–28px número de KPI · 17–20px título de card · 13–13.5px corpo · 11–12px secundário · 10.5–11.5px labels em CAPS com `letter-spacing: 0.05–0.06em`

### Forma e espaço
- Radius: 12px cards · 8px botões/inputs · 999px pills/badges/avatares · 16px modais · 38px frames de celular
- Sombras: NÃO usar; elevação por cor de fundo + borda 1px `--border`. Exceção: toasts (`0 8px 28px rgba(0,0,0,0.45)`) e popover de pin
- Grid de 8px; padding de tela `28px 32px`; gap entre cards 14–16px; conteúdo max-width 1180–1320px centrado
- Foco de teclado: `outline: 2px solid #4DD6E8; outline-offset: 2px` em todos os controles
- Motion: transições 150–200ms ease-out; entrada de cards `rise` (opacity + translateY(8px), 350ms, stagger de 50ms por card); respeitar `prefers-reduced-motion`
- Ícones: Lucide, traço 1.5px, 18px na nav / 14–16px inline

### Elemento-assinatura: anel orbital
Círculo com borda gradiente feito por wrapper `padding:1.5px; border-radius:999px; background:linear-gradient(135deg,#2E6BE6,#4DD6E8)` contendo círculo interno `--bg-deep`. Usos: (1) avatar/logo do cliente na sidebar; (2) anéis de progresso SVG (`stroke:url(#ringG)`, stroke-width 3–6, dasharray proporcional, rotate(-90)); (3) selo de conclusão da Academy; (4) estados vazios. Definir `<defs>` dos gradientes SVG (`#ringG`, `#areaG`) UMA vez em um SVG 0×0 sempre montado.

## Layout Global
- **Sidebar fixa 236px**, colapsável para 64px (só ícones, transição width 200ms). Topo: anel orbital + logo/monograma do CLIENTE (white-label) + nome + segmento. Nav: itens 13.5px, ativo = fundo `--bg-elevated` + `inset 2px 0 0 #2E6BE6` + texto primário; badge âmbar de contagem no item Criativos. Rodapé: botão de colapso + "Powered by ORBITAL" discreto (marca clara no escuro, escura no claro).
- **Topbar 60px**: seletor de conta (só Dono), busca global (`flex:0 1 320px; min-width:70px`), segmented "VER COMO" (Dono/Gestor/Vendedor/Orbital — recurso do protótipo p/ demo de RBAC), toggle de tema sol/lua, botão prévia mobile (ícone), sino com dot vermelho, chip do usuário (encolhe com ellipsis, avatar nunca corta; clique → tela de Login).
- **Mobile**: sidebar vira bottom-nav de 5 itens (Painel, Conversas, Agenda, Criativos, Mais), hit targets ≥44px — ver tela "Prévia mobile".

## RBAC (regra não negociável)
Módulos ocultos, nunca desabilitados:
- **Dono (João)**: tudo. Único que APROVA criativos.
- **Gestor (Paula)**: Painel (sem Faturamento — 4º KPI vira "1ª resposta do time"; sem seletor de layout), Conversas (todas), Funil, Equipe, Agenda (de todos), Criativos (sem botão Aprovar), Processos, Academy. Sem Vendas, Financeiro, Cobranças, Anúncios, Configurações.
- **Vendedor (Maria)**: Painel pessoal, Conversas (só as suas + não atribuídas, filtro padrão "Minhas"), Agenda (só a sua, sem filtro por pessoa), Academy.
- **Equipe Orbital (Lucas)**: troca para o app admin "Central Orbital" (sidebar própria "Orbital HQ").

## Telas (visão cliente)
1. **Painel** — saudação "Bom dia/Boa tarde, {nome} 👋" + data; 3 layouts (A padrão: 4 KPIs / gráfico área 2fr + "Aguardando sua ação" 1fr / timeline + anel 8 de 12; B número-herói com gradiente; C denso). KPI: label CAPS, número Space Grotesk 32px, delta verde/vermelho com "vs. mês anterior". Gráfico "Leads por dia": área com gradiente azul→transparente, linha #2E6BE6 2px, grid lines `--hairline`, ponto final ciano. Pendências clicáveis navegam para o módulo.
2. **Conversas (WhatsApp)** — 3 colunas (lista 300px / chat flex / contato 280px; min-width 960px com scroll horizontal). Pill verde "WhatsApp conectado" abre modal de QR/sessão. Filtros Minhas/Não atribuídas/Todas. Item: avatar colorido translúcido, prévia com ellipsis, badge de não lidas azul, etiqueta (Lead novo ciano / Orçamento azul / Pós-venda verde). Chat: recebidas à esquerda (`--bg-elevated`, radius 12/12/12/3), enviadas à direita (`--bubble-out`, radius 12/12/3/12), nota interna âmbar translúcida com header "NOTA INTERNA · SÓ A EQUIPE VÊ". Respostas rápidas em chips; toggle nota muda o composer para âmbar. Header: Atribuir a…/Resolver, "Atendido por {nome}". Painel do contato: etiquetas, histórico de compras (se e-commerce), compromissos + "+ Agendar" (abre modal da Agenda com contato vinculado), anotações.
3. **Criativos** — kanban 4 colunas (Em produção → Aguardando aprovação [contador âmbar] → Aprovado → Publicado), cards com thumb gradiente escuro + ícone do tipo, badge tipo (Imagem ciano/Vídeo azul/Carrossel verde/Story âmbar), prazo, avatar. Drag entre colunas → toast. Estado vazio: anel orbital + "Nenhum criativo por aqui. Sua próxima campanha está em produção 🛰️". **Modal de revisão**: 2 colunas — mockup de celular com post do Instagram (clique na imagem cria PIN numerado azul com comentário, estilo Figma) / painel com versões V1-V3, legenda, comentários (pins referenciados). Rodapé: "✓ Aprovar" (verde, só Dono) → modal de confirmação → card move + log "Aprovado por {nome} em {data} às {hora}" + toast; "Solicitar ajustes" (outline âmbar) exige texto e move para Em produção.
4. **Funil (CRM)** — kanban 4 etapas NOMEADAS PELO NICHO (ver Nichos), KPIs (abertas, valor no funil, taxa de ganho, tempo médio), cards com valor verde, detalhe do nicho, origem (WhatsApp/Instagram/Anúncio/Indicação), dias na etapa; drag; "+ Nova oportunidade".
5. **Cobranças/Orçamentos** — nome muda por nicho; KPIs; lista com nº, tipo Único/Recorrente, PIX/Boleto/Cartão, status (Enviado ciano/Aceito e Pago verdes/Aguardando âmbar/Recusado vermelho), botão enviar por WhatsApp; modal de criação com lembrete de vencimento por WhatsApp (checkbox marcado por padrão).
6. **Anúncios** — filtros período (7d/30d/Personalizado com date-range modal) e plataforma; 7 KPIs com tooltip explicativo em pt-BR (regra: leigo entende); gráfico Investimento×Leads (2 linhas); card "Resumo do estrategista" (borda azul translúcida, texto humano assinado); tabela de campanhas ordenável com sparklines e pill Ativa/Pausada; Exportar relatório (PDF).
7. **Vendas & E-commerce** — sub-abas Visão geral (KPIs, barras empilhadas por canal: Nuvem Shop azul-royal, Mercado Livre âmbar, Shopee vermelho, TikTok ciano; alertas), Pedidos (tabela unificada com badge de canal e filtros), Produtos (estoque, sync verde "Sincronizado com Bling" / âmbar "Divergência").
8. **Financeiro** — seletor de LOJA (multi-CNPJ) filtra tudo; abas: Visão geral (KPIs, Entradas×Saídas 6 meses, DRE simplificado), Contas (a pagar/receber com checkbox pago, lembretes, atrasado vermelho, "+ Novo lançamento" com recorrência), Folha & Comissões (comissão = % configurável × vendas atribuídas do vendedor — recalcula tudo ao trocar 3/5/7%), Notas fiscais (emissão via Bling), Empresas & Lojas (cadastro CNPJ/razão/regime + contas bancárias com **saldo manual editável** — sem Open Finance no MVP, estilo planilha).
9. **Equipe & Desempenho** — KPIs do time; ranking ordenável (anel dourado no 1º, badge âmbar "Atenção" se 1ª resposta >5min, sparkline); drill-down lateral com meta (anel), atendimentos/dia (barras), horários de pico, etiquetas frequentes.
10. **Agenda & Lembretes** — visões Mês/Semana(padrão)/Dia/Lista; tipos com cor (Reunião azul, Follow-up ciano, Entrega âmbar, Pessoal cinza) + legenda; filtro por pessoa (Dono/Gestor); painel "Hoje" com contagem regressiva e "Enviar lembrete agora"; modal de criação SEMPRE pergunta lembrete, padrão "1 hora antes, por WhatsApp" já marcado.
11. **Processos** — abas Projetos (anel de progresso), Tarefas (checkbox, Agência/Cliente, prioridade), Arquivos (grid), Solicitações (form → ticket com status).
12. **Academy** — grid de trilhas (capa, progresso, selo anel ao concluir); tela de aula (player 16:9 + lista com checks + materiais + quiz com feedback e certificado).
13. **Configurações** — Usuários & Permissões (tabela, convite, editor de papel com matriz Ver/Criar/Editar/Excluir × 8 módulos + presets, exclusão exige digitar o nome + transferência, log de auditoria), Integrações (galeria de cards com status cinza/verde/vermelho + fluxo conectar com passos e teste), White-label (contas, personalização logo/cor/domínio, **preset de segmento** com preview ao vivo).
14. **Login** — split: painel de marca com textura estelar sutil (radial-gradients a 2–3% de opacidade — só aqui), frase "Tudo que importa, em uma só órbita." com gradiente; form limpo à direita; sem cadastro público.
15. **Prévia mobile** — 3 frames 360px: Painel, Criativos (Aprovar/Solicitar ajustes com botões ≥44px), Conversas; bottom-nav 5 itens.

## Telas (visão Orbital · Central Orbital)
Sidebar "Orbital HQ": Visão geral (contas ativas, MRR, usuários, demandas; saúde das contas; atividade) · Funil da agência (prospecção de novos clientes, MRR potencial) · Contas de clientes (plano clicável para trocar, MRR, "Acessar conta" → entra como Dono com o preset do nicho, Suspender/Reativar, "+ Nova conta" com segmento+plano) · Criativos (o MESMO board do cliente; "+ Enviar criativo para aprovação" cria card em Aguardando — fecha o ciclo agência→cliente→aprovação) · Planos (preço editável inline; módulos por plano com toggle; MRR recalcula) · Faturamento (assinaturas + faturas Paga/Atrasada/Aberta com "Cobrar por WhatsApp"/"Marcar paga") · Demandas (tickets de todas as contas; "Assumir"; ticket de criativo tem "Responder com criativo" pré-preenchido) · Gestão do HUB (uptime/versão/backup, serviços com status e Reiniciar, equipe interna com papéis, toggles: modo manutenção, criação de contas, beta; domínio base).

## Sistema de nichos (white-label profundo)
Objeto `NICHOS` no protótipo define, por segmento: nome do funil, 4 etapas, nome do módulo de cobrança, nome do documento e exemplos de copy. 8 presets: varejo, escola, autopecas, clinica, imobiliaria, academia, restaurante, servicos (ex.: escola → "Funil de matrículas": Interessado→Visita agendada→Proposta enviada→Matriculado; módulo "Mensalidades"). O preset é escolhido por conta (na criação e no White-label) e renomeia sidebar, títulos, etapas e placeholders. Implementar como configuração por tenant.

## Coerência de dados (preservar em demos)
Leads do mês = 342 em TODAS as telas (soma da série do gráfico = KPI = Anúncios; CPL R$ 36,40 = 12.450÷342). Faturamento R$ 86.320 = soma das lojas (24.900 + 61.420) = Entradas do Financeiro. 3 criativos aguardando = badge da sidebar = pendência do Painel. Vendas atribuídas da Equipe (Maria 16.480 / João 12.230 / Ana 10.230) alimentam as comissões da Folha. Saldo em caixa = soma dos saldos bancários das empresas. MRR da agência = soma dos planos das contas.

## Interações & Estado (resumo)
- Toasts no canto superior direito (fundo `--bg-elevated`, dot colorido, 3.8s) para TODA ação — feedback imediato obrigatório.
- Kanbans: HTML5 drag & drop; mover para coluna final dispara toast celebratório.
- Edição inline "estilo planilha": saldo bancário e preço de plano (clique no valor → input + Enter/OK).
- Modais: overlay `rgba(11,14,26,0.8)` + blur(4px), painel `--bg-elevated` radius 16, animação rise 180ms.
- Ações destrutivas: confirmação digitando o nome + opção de transferência.
- Erros/textos sempre em pt-BR claro, sem jargão; botões com verbos de ação.
- Estado por tela está na classe `Component` do protótipo (nomes autoexplicativos) — usar como referência do modelo de dados.

## Assets
- Logo Orbital fornecido pelo cliente (anel + estrela): versões recolorida clara e escura em `assets/`. No portal do cliente a marca do CLIENTE domina; Orbital aparece só no "Powered by" e no Login.
- Thumbs de criativos/produtos são placeholders (gradientes escuros) — substituir por mídia real.
- Ícones: recriar com `lucide-react` (stroke 1.5).

## Files
- `Orbital Hub.dc.html` — protótipo completo (template + lógica + dados de exemplo)
- `assets/orbital-mark-light.png`, `assets/orbital-mark-dark.png`, `assets/orbital-logo-light.png`
