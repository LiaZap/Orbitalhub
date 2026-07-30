# Regras de Negocio — Orbital Hub

Fonte da verdade dos fluxos e invariantes do produto. Toda regra nova
implementada em codigo DEVE ser registrada aqui.

## 1. Multi-tenant (white-label)

- Cada cliente da agencia e uma **conta** (tenant). A marca do CLIENTE domina
  o portal; Orbital aparece so no "Powered by" e no Login.
- Toda tabela de dados de cliente tem `conta_id`; toda query filtra pelo
  tenant da sessao. Vazamento entre contas e o bug mais grave possivel.
- White-label por conta: logo, cor, dominio e **preset de segmento (nicho)**.
- Sem cadastro publico — usuarios entram por convite.

## 2. Sistema de Nichos (white-label profundo)

Objeto `NICHOS` (referencia: classe `Component` do prototipo) define por
segmento: nome do funil, as 4 etapas, nome do modulo de cobranca, nome do
documento e exemplos de copy.

8 presets: `varejo`, `escola`, `autopecas`, `clinica`, `imobiliaria`,
`academia`, `restaurante`, `servicos`.

Exemplo — escola: funil = "Funil de matriculas" com etapas
Interessado -> Visita agendada -> Proposta enviada -> Matriculado;
modulo de cobrancas = "Mensalidades".

**Invariantes:**
- O preset e escolhido POR CONTA (na criacao e no White-label) e renomeia
  sidebar, titulos, etapas do funil e placeholders
- NUNCA hardcodar nomes de etapas/modulos — sempre ler da configuracao do tenant
- Implementar em `src/lib/nichos/` como configuracao tipada por tenant
- Trocar o preset no White-label tem preview ao vivo

## 3. Fluxo de Criativos (ciclo agencia -> cliente)

1. Equipe Orbital produz e envia ("+ Enviar criativo para aprovacao" na
   Central Orbital) -> card entra em **Aguardando aprovacao** no board do cliente
2. Board kanban: Em producao -> Aguardando aprovacao (contador ambar na
   sidebar) -> Aprovado -> Publicado
3. Revisao: modal 2 colunas — mockup de celular (post Instagram) + painel de
   versoes V1-V3, legenda e comentarios. Clique na imagem cria PIN numerado
   com comentario (estilo Figma)
4. **So o Dono aprova.** Aprovar -> modal de confirmacao -> card move ->
   log "Aprovado por {nome} em {data} as {hora}" nos comentarios -> toast
5. "Solicitar ajustes" EXIGE texto e move o card para Em producao
6. Tudo entra na trilha de auditoria

## 4. Coerencia de Dados (preservar em demos/mocks)

Os numeros de exemplo sao COERENTES entre telas. Mocks tipados centralizados
em `src/lib/mocks/` — uma unica fonte derivando os agregados:

| Invariante | Valor |
|-----------|-------|
| Leads do mes | 342 em TODAS as telas (soma da serie do grafico = KPI = Anuncios) |
| CPL | R$ 36,40 = 12.450 / 342 |
| Faturamento | R$ 86.320 = soma das lojas (24.900 + 61.420) = Entradas do Financeiro |
| Criativos aguardando | 3 = badge da sidebar = pendencia do Painel |
| Vendas atribuidas | Maria 16.480 / Joao 12.230 / Ana 10.230 -> alimentam comissoes da Folha |
| Saldo em caixa | soma dos saldos bancarios das empresas |
| MRR da agencia | soma dos planos das contas |

Nunca inventar numero solto em uma tela — derivar da fonte.

## 5. Financeiro

- Seletor de **loja** (multi-CNPJ) filtra tudo
- Comissao = % configuravel (3/5/7%) x vendas atribuidas do vendedor —
  trocar o % recalcula tudo
- Saldo bancario e **manual editavel** (edicao inline estilo planilha) —
  sem Open Finance no MVP
- Notas fiscais via Bling (mock no MVP)
- Contas a pagar/receber com lembretes; atrasado em vermelho

## 6. Agenda & Lembretes

- Modal de criacao SEMPRE pergunta lembrete; padrao **"1 hora antes, por
  WhatsApp"** ja marcado
- Cobrancas: checkbox de lembrete de vencimento por WhatsApp marcado por padrao
- Envio de lembretes e job de fila (BullMQ, FIFO, idempotente, DLQ) —
  nunca em memoria

## 7. Conversas (WhatsApp)

- Filtros: Minhas / Nao atribuidas / Todas (Vendedor so ve as duas primeiras)
- Nota interna (ambar) e visivel SO para a equipe — nunca vai para o cliente
- Atribuir/Resolver registram "Atendido por {nome}"
- Etiquetas: Lead novo (ciano), Orcamento (azul), Pos-venda (verde)
- Painel do contato: etiquetas, historico de compras (se e-commerce),
  compromissos com "+ Agendar" vinculando o contato

## 8. Central Orbital (admin da agencia)

- Planos: preco editavel inline; modulos por plano com toggle; MRR recalcula
- Faturamento: faturas Paga/Atrasada/Aberta com "Cobrar por WhatsApp" /
  "Marcar paga"
- Demandas: tickets de todas as contas; "Assumir"; ticket de criativo tem
  "Responder com criativo" pre-preenchido
- Contas: suspender/reativar; "+ Nova conta" exige segmento (nicho) + plano
- Gestao do HUB: toggles de modo manutencao, criacao de contas, beta

## 9. Auditoria (transversal)

Toda acao registra QUEM (user_id), O QUE (criou / alterou campo X de Y para Z /
deletou / aprovou / acessou como Orbital) e QUANDO. Registros deletados
(soft delete) aparecem no painel do Dono/admin com quem deletou e o que era.

## 10. Integracoes Externas (pos-MVP)

WhatsApp API, Meta Ads, Bling, marketplaces (Nuvem Shop, Mercado Livre,
Shopee, TikTok): criar interfaces/services mockados com a MESMA assinatura
para trocar a implementacao sem tocar na UI. Galeria de integracoes em
Configuracoes com status e fluxo de conexao com teste.
