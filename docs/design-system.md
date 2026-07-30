# Design System — Orbital Hub

Fonte da verdade de UI. Valores extraidos do handoff hi-fi
(`design_handoff/README.md` + prototipo `design_handoff/Orbital Hub.dc.html`).
Toda tela deve ser pixel-perfect em relacao ao prototipo.

Conceito de marca: "centro de controle de missao" espacial, sobrio. A empresa
do CLIENTE e o centro da orbita (white-label). Unico ornamento tematico:
o **anel orbital** (arco fino azul->ciano).

## 1. Tokens de Cor (CSS custom properties)

Dois temas. ESCURO e o padrao. Definir em `:root`/`[data-theme]` e consumir
via Tailwind (`hsl(var(--...))` ou cores arbitrarias) — NUNCA hardcodar hex
em componente.

| Token | Escuro | Claro | Uso |
|-------|--------|-------|-----|
| `--bg-deep` | `#0D0E11` | `#F4F2EE` | fundo principal |
| `--bg-surface` | `#16181D` | `#FFFFFF` | cards, tabelas |
| `--bg-elevated` | `#202329` | `#EFECE6` | modais, hovers, baloes recebidos |
| `--text-primary` | `#F2F3F5` | `#1B1A16` | titulos, texto principal |
| `--text-soft` | `#C5C8CF` | `#423E35` | paragrafos |
| `--text-muted` | `#8B9099` | `#726C60` | labels, legendas |
| `--text-faint` | `#585D67` | `#A39C8E` | placeholders |
| `--violet-soft` | `#93B2FF` | `#33302A` | acento suave do primario |
| `--bubble-out` | `#1B2A49` | `#ECE7DF` | balao enviado, avatar-chip |
| `--border` | `rgba(255,255,255,0.07)` | `rgba(38,32,20,0.10)` | borda padrao 1px |
| `--border-2` | alfa 0.09 | alfa 0.14 | borda enfatizada |
| `--border-3` | alfa 0.13 | alfa 0.20 | borda forte |
| `--border-4` | alfa 0.20 | alfa 0.28 | borda maxima |
| `--hairline` | `rgba(255,255,255,0.05)` | `rgba(38,32,20,0.08)` | divisores |
| `--hairline-faint` | alfa 0.03 | alfa 0.05 | grid lines de grafico |
| `--kanban-col` | `rgba(255,255,255,0.03)` | `rgba(38,32,20,0.05)` | fundo coluna kanban |

Tema ESCURO = **neutro premium** (near-black SEM navy) + azul royal refinado.
Tema CLARO = **warm neutral premium**: off-white morno + cards brancos + texto
quase-preto morno + bordas mornas visiveis (elevacao por cor, sem sombra).

### Acento — azul royal no escuro, MONOCROMATICO grafite no claro (por tema, nao fixo)

`--primario`/`--primario-hover`/`--texto-sobre-solido` moram nos blocos de tema:
o white-label de acento do Dono sobrescreve por cima.

| Token | Escuro | Claro | Uso |
|-------|--------|-------|-----|
| `--primario` | `#4361EE` (hover `#5B74F5`) | `#1F1D19` (hover `#38342C`) | botoes primarios, links, item ativo, linhas de grafico |
| `--texto-sobre-solido` | `#FFFFFF` | `#FFFFFF` | texto sobre acento solido |

### Sidebar — sempre ESCURA, mas `--sidebar-bg` por TEMA

Ilha escura sobre conteudo claro; recessed (mais escura que o conteudo) no dark.
Demais tokens de sidebar sao fixos. A nav e AGRUPADA por seção (rotulos
`text-[10px] uppercase tracking-[0.14em]`).

| Token | Escuro | Claro | Uso |
|-------|--------|-------|-----|
| `--sidebar-bg` | `#0A0B0D` (recessed) | `#141414` (ilha) | fundo da barra |
| `--sidebar-fg` | `#EDEDED` | `#EDEDED` | item ativo, marca, barra de ativo |
| `--sidebar-fg-muted` | `#9A9A9E` | `#9A9A9E` | itens inativos |
| `--sidebar-label` | `#6D6D72` | `#6D6D72` | rotulo de seção |
| `--sidebar-item-active` | `rgba(255,255,255,0.10)` | idem | fundo do item ativo |
| `--sidebar-item-hover` | `rgba(255,255,255,0.05)` | idem | hover |
| `--sidebar-border` | `rgba(255,255,255,0.07)` | idem | divisores da barra |

### Cores fixas de DADOS (iguais nos dois temas — dao vida aos KPIs)

| Nome | Valor | Uso |
|------|-------|-----|
| Ciano (acento) | `#4DD6E8` | gradientes, foco, graficos, badges informativos |
| Sucesso | `#3ECF8E` (texto sobre verde: `#06261A`) | positivo, pago, aprovado |
| Atencao/pendente | `#F5B84D` | pendencias, notas internas |
| Erro/negativo | `#F06A6A` | erros, atrasado, recusado |
| Gradiente de marca | `linear-gradient(135deg,#4361EE,#4DD6E8)` | anel orbital, barras de progresso — **UM uso por tela** |
| Gradiente faturamento | `linear-gradient(135deg,#3ECF8E,#4DD6E8)` | numero-heroi do Painel (background-clip:text) |
| Ouro 1o lugar | `linear-gradient(135deg,#F5B84D,#F0D48A)` | anel 1.5px no avatar do ranking |

**Badges translucidos**: cor do texto + mesma cor a ~10-15% de alfa como fundo
(padrao `cor` + `cor + '1F'`).

## 2. Tipografia

- Display/titulos: **Space Grotesk** 700/500 (Google Fonts / next/font)
- Corpo/UI: **Inter** 400/500/600
- Numeros/tabelas: Inter com `font-variant-numeric: tabular-nums`

| Elemento | Tamanho |
|----------|---------|
| Titulo de pagina | 32px |
| Numero de KPI | 26-28px (32px no Painel) |
| Titulo de card | 17-20px |
| Corpo | 13-13.5px |
| Secundario | 11-12px |
| Labels CAPS | 10.5-11.5px, `letter-spacing: 0.05-0.06em` |

## 3. Forma, Espaco e Movimento

- **Radius**: 12px cards · 8px botoes/inputs · 999px pills/badges/avatares ·
  16px modais · 38px frames de celular
- **Sombras: PROIBIDAS.** Elevacao por cor de fundo + borda 1px `--border`.
  Excecoes: toasts (`0 8px 28px rgba(0,0,0,0.45)`) e popover de pin.
- **Grid de 8px**; padding de tela `28px 32px`; gap entre cards 14-16px;
  conteudo max-width 1180-1320px centrado
- **Foco de teclado**: `outline: 2px solid #4DD6E8; outline-offset: 2px`
  em TODOS os controles
- **Motion**: transicoes 150-200ms ease-out; entrada de cards `rise`
  (opacity + translateY(8px), 350ms, stagger 50ms por card); respeitar
  `prefers-reduced-motion`
- **Icones**: Lucide, traco 1.5px, 18px na nav / 14-16px inline

## 4. Anel Orbital (elemento-assinatura)

Circulo com borda gradiente: wrapper `padding:1.5px; border-radius:999px;
background:linear-gradient(135deg,#2E6BE6,#4DD6E8)` contendo circulo interno
`--bg-deep`.

Usos permitidos (e SO estes):
1. Avatar/logo do cliente na sidebar
2. Aneis de progresso SVG (`stroke:url(#ringG)`, stroke-width 3-6,
   dasharray proporcional, `rotate(-90)`)
3. Selo de conclusao da Academy
4. Estados vazios

Definir `<defs>` dos gradientes SVG (`#ringG`, `#areaG`) UMA vez em um
SVG 0x0 sempre montado.

## 5. Componentes Base (construir ANTES das telas)

Todos em `src/components/ui/` (shadcn customizado com os tokens):

| Componente | Requisitos |
|------------|-----------|
| Botao | primario / secundario / fantasma / destrutivo; foco ciano 2px |
| Card de KPI | label CAPS, numero Space Grotesk, delta verde/vermelho "vs. mes anterior" |
| Badge/Pill | translucido (cor + alfa ~12%) |
| Tabela | ordenavel, tabular-nums, linhas com `--hairline` |
| Input/Select/Textarea | radius 8px, foco ciano |
| Modal | overlay `rgba(11,14,26,0.8)` + blur(4px), painel `--bg-elevated` radius 16, animacao rise 180ms |
| Toast | canto superior direito, fundo `--bg-elevated`, dot colorido, 3.8s — TODA acao dispara |
| Kanban | HTML5 drag & drop; coluna `--kanban-col`; mover p/ coluna final = toast celebratorio |
| Anel Orbital | avatar com borda gradiente + anel de progresso SVG |
| Skeleton | estados de carregamento |
| ModalConfirmacaoBlock | acoes criticas: block 3s, sem ESC/click-fora; destrutivas exigem digitar o nome |

## 6. Layout Global

- **Sidebar fixa 236px**, colapsavel para 64px (so icones, transicao 200ms).
  Topo: anel orbital + logo do CLIENTE (white-label) + nome + segmento.
  Item ativo = fundo `--bg-elevated` + `inset 2px 0 0 #2E6BE6` + texto primario.
  Badge ambar de contagem no item Criativos.
  Rodape: colapso + "Powered by ORBITAL" discreto.
- **Topbar 60px**: seletor de conta (so Dono), busca global
  (`flex:0 1 320px; min-width:70px`), segmented "VER COMO" (demo RBAC),
  toggle de tema, previa mobile, sino com dot, chip do usuario.
- **Mobile**: bottom-nav 5 itens (Painel, Conversas, Agenda, Criativos, Mais),
  hit targets >= 44px.

## 7. Copy e Idioma

- UI 100% pt-BR, sem jargao tecnico (regra: leigo entende)
- Botoes com verbos de acao ("Enviar cobranca", nao "OK")
- Tooltips explicativos em metricas de anuncios (CPL, CTR...)
- Estados vazios com personalidade sobria (ex.: anel orbital + "Nenhum
  criativo por aqui. Sua proxima campanha esta em producao 🛰️")

## 8. Checklist de Fidelidade (antes de dar tela por pronta)

- [ ] Comparou lado a lado com a mesma tela do prototipo HTML?
- [ ] Cores todas via tokens (zero hex hardcodado)?
- [ ] Sem sombras (exceto toast/popover)?
- [ ] Gradiente de marca no maximo 1x na tela?
- [ ] Tipografia (familia, tamanho, CAPS+tracking) confere?
- [ ] Espacamentos no grid de 8px?
- [ ] Foco visivel ciano em todos os controles?
- [ ] Funciona nos DOIS temas?
- [ ] Toast em toda acao? Estados carregando/vazio/erro tratados?
- [ ] `prefers-reduced-motion` respeitado?
