---
name: how-to-use-guide
description: >-
  Cria um guia "como usar" em PDF de um recurso do Orbital Hub (portal white-label de gestão da Agência Orbital), escrito para quem VAI
  USAR — dono da conta, gestor, vendedor, equipe Orbital — com prints reais da aplicação rodando e
  os dados pessoais anonimizados. Use quando o usuário pedir "como usar", "guia do cliente", "explica a aprovação de criativos", "documenta esse módulo para o cliente",
  "guia do usuário", "manual", "tutorial para o cliente", "passo a passo", "material para mandar no
  WhatsApp", "release notes", ou "das últimas N melhorias faz um como-usar". NÃO use para
  documentação técnica interna (essa é `repo-docs-sync`), para auditoria de dados, nem para
  escrever código.
---

# Guia "Como usar" — Orbital Hub

Produz um PDF de 6 a 10 páginas ensinando alguém a usar um recurso do sistema. O leitor não vai ler
duas vezes: ele quer saber **onde clicar** e **o que vai acontecer**.

> **Nome em inglês, conteúdo em português.** O identificador é `how-to-use-guide` por convenção
> (skill sempre em kebab-case inglês), mas tudo que ela produz é PT-BR. Quem lê é brasileiro.

## 1. Decida a AUDIÊNCIA antes de escrever

| Variante | Leitor | Vocabulário interno | Prints de onde |
| :--- | :--- | :--- | :--- |
| **Dono (cliente da agência)** (padrão) | quem vê tudo e aprova criativos | ❌ nunca | portal com o preset do nicho dele |
| **Gestor** | sem Vendas, Financeiro, Cobranças, Anúncios e Configurações | ❌ nunca | portal com os módulos do papel Gestor |
| **Vendedor** | painel pessoal, próprias conversas e agenda, Academy | ❌ nunca | portal do papel Vendedor |
| **Equipe Orbital** | quem opera a Central Orbital | ✅ é a linguagem dele | Central Orbital |

> [!CAUTION]
> **Variante externa — o que NUNCA entra:** nome de tabela ou coluna (`conta_id`, `is_deleted`), rota de API, variável de ambiente, nome de arquivo de código, **dado ou marca de outra conta** — o portal é white-label e multi-tenant, **a Central Orbital** em qualquer guia de cliente, nome de etapa de funil genérico quando o nicho do cliente renomeia. Se qualquer um desses aparecer no
> rascunho, está errado — isso é documentação interna e mora em `docs/`.
>
> **Regra de ouro:** o cliente quer saber **o que ele consegue fazer no portal dele**. Cada papel vê um portal diferente — o guia tem que ser do papel certo, com o vocabulário do nicho certo.

> [!IMPORTANT]
> **Se o recurso mexe em dinheiro ou em dado que não volta**, a pergunta mais importante é
> **"o que NÃO acontece"**. Neste sistema:
>
> - **módulo que o papel não tem simplesmente não aparece** — não é botão desabilitado, é módulo oculto;
> - **só o Dono aprova criativo**, e a aprovação fica registrada com nome e data;
> - **cada conta vê só os próprios dados**;
> - **ação destrutiva pede o nome digitado** e oferece transferência antes de excluir.
>
> Confirme cada uma nos docs do projeto antes de escrever — são invariantes do sistema, não opinião.

## 2. Passo 0 — preparar a marca

A marca é única (Orbital Hub) e os ativos vivem em `assets/marca/`:

```bash
node .claude/skills/how-to-use-guide/scripts/preparar-marca.mjs
```

Copia `assets/marca/` para `.tmp_guia/marca/`, que é onde o montador procura. **Leia
`assets/marca/LEIA-ME.md`** — `logo-negativo.svg`, `logo-tinta.svg` e `icone.png` ainda precisam ser
colocados lá na primeira vez. O montador aborta se faltar ativo, de propósito.

> `--marca` é cor de **preenchimento**; para texto, filete e número em papel branco use
> `--marca-texto`. Cor de marca raramente tem contraste suficiente para texto.

## 3. Passo 1 — levantar o que entra no guia

Pergunte ao usuário quais recursos entram. Se ele disser "as últimas N melhorias", leia
`git log --oneline -n 20` + `git status --short` e **proponha a lista antes de escrever**.

Para cada recurso, responda três perguntas na ótica do leitor:
- Que problema isso resolve **para ele**?
- Onde ele clica?
- O que acontece depois — e, se a ação não tem volta, o que **não** acontece?

## 4. Passo 2 — capturar os prints da aplicação REAL

Nunca desenhe mockup nem descreva a tela de memória.

```bash
node .claude/skills/how-to-use-guide/scripts/capturar-prints.mjs \
  .tmp_guia/perfil-chrome .tmp_guia/prints <email> <senha>
```

Sobe o Chrome headless, faz login **de verdade no formulário**, força tema claro e salva PNG em 2x.
Edite o "roteiro dos prints" no fim do arquivo para o fluxo da vez. `.tmp_guia/prints` é o diretório
que `montar-guia.mjs` procura; o nome de cada PNG é o que você cita em `{{PRINT:nome}}`.

**Seletores reais deste projeto** (verificados no código — confira antes de editar o roteiro):

| Tela | Rota | Campos |
| :--- | :--- | :--- |
| Entrar | `/login` | confira o formulário real antes de editar o roteiro |

Pré-requisito: `npm run dev` na porta **3000**.

> [!CAUTION]
> **Decida o PAPEL antes de capturar.** As 4 personas veem portais diferentes, e módulo que o papel
> não tem **não aparece**. Um guia de Vendedor com print de tela de Financeiro descreve algo que
> aquele leitor nunca vai encontrar. Capture logado no papel do guia.
> 
> E **nunca** use print da Central Orbital em material de cliente — ela mostra todas as contas.

> [!IMPORTANT]
> **O nicho renomeia o vocabulário.** São 8 presets que trocam nome de funil, etapas, módulo de
> cobranças e placeholders. Escreva o guia com os nomes que **aquele cliente** vê, não com os nomes
> genéricos do código. Se o guia é para vários nichos, diga isso no texto e use um exemplo
> consistente do começo ao fim.

> [!WARNING]
> **Anonimize sempre — e confira PNG a PNG.** O que cada tela expõe:
>
> | Tela | O que expõe |
> | :--- | :--- |
> | `Painel` | números da conta — Faturamento só para o Dono |
> | `Atendimento (WhatsApp)` | conversas com os clientes finais |
> | `CRM / Funil` | leads e negócios; **os nomes das etapas mudam por nicho** |
> | `Criativos` | peças da agência; botão Aprovar só para o Dono |
> | `Cobranças / Financeiro` | valores por loja |
> | `E-commerce` | produtos e pedidos dos marketplaces |
> | `Equipe / Configurações` | usuários, papéis e integrações |
> | `Central Orbital` | **todas as contas da agência** — nunca em guia de cliente |
>
> O script carrega `scripts/anonimizar.js`, que troca nome/documento/e-mail/telefone/endereço por
> valores fictícios. **Ajuste os nomes fictícios e o `operador` em `anonimizar.js`** para a realidade
> deste projeto antes do primeiro guia — o modelo veio com nomes de outra empresa.

> [!CAUTION]
> **Nunca escreva o JS de anonimização dentro de um template literal.** O template literal processa
> escapes: `\s` vira `s` e `\/` vira `/`, então a função lança em silêncio e os prints saem **sem
> anonimização nenhuma**, com aparência correta. Mantenha o código em `anonimizar.js` e carregue com
> `readFileSync` — é assim que o script já faz.

> [!CAUTION]
> **O banco de desenvolvimento pode ser cópia de produção.** O `capturar-prints.mjs` é **read-only**
> de propósito: o helper `clicar()` recusa botão de ação destrutiva ou de gravação (Salvar, Receber,
> Estornar, Cancelar, Excluir, Importar). Se o guia precisa mostrar uma dessas ações, use um banco
> **local** — não afrouxe a guarda.

## 5. Passo 3 — escrever as páginas

Copie o esqueleto e troque o texto — **não** escreva `<html>`/`<head>`/`<style>`, quem traz isso é o
montador:

```bash
cp .claude/skills/how-to-use-guide/assets/exemplo-paginas.html .tmp_guia/paginas.html
```

Cada página é uma `<section class="pagina">`. Ativos entram por placeholder: `{{LOGO_NEGATIVO}}` (só
na capa escura), `{{LOGO_TINTA}}`, `{{ICONE}}` e `{{PRINT:01-nome}}`.

## 6. Passo 4 — montar e gerar o PDF

```bash
node .claude/skills/how-to-use-guide/scripts/montar-guia.mjs \
  .tmp_guia/paginas.html .tmp_guia/guia.html --titulo "<título do guia>"
```

Injeta os tokens da marca, embute logo e prints em base64 (o PDF tem que ser **um arquivo único**),
grava o título nas propriedades do PDF e diz quantas páginas você escreveu. Placeholder sem ativo
**aborta** de propósito — print faltando viraria um retângulo escuro que ninguém nota. Depois:

```bash
"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu \
  --no-pdf-header-footer --print-to-pdf="$HOME/Downloads/OrbitalHub-<Assunto>.pdf" \
  "file://$PWD/.tmp_guia/guia.html"
```

O montador já imprime o comando com o nome certo.

## 7. Passo 5 — verificação obrigatória

1. **Contagem de páginas** bate com o número de `<section class="pagina">`:
   ```bash
   python -c "import re,sys;d=open(sys.argv[1],'rb').read();print(len(re.findall(rb'/Type\s*/Page[^s]',d)))" <pdf>
   ```
   Veio **menos**? Alguma `section` não fechou. **Nunca vem mais** — `.pagina` tem `height:297mm` +
   `overflow:hidden`, então o que estoura é **recortado em silêncio**.
2. **Olhe o resultado — TODAS as páginas.** Renderize e confira; não confie no HTML. A capa é a única
   página sem print — os defeitos moram nas páginas internas.
3. **Varra vazamento — removendo o base64 antes.** Grep direto dá falso positivo (as imagens
   embutidas são megabytes de base64 e contêm qualquer sequência por acaso):
   ```bash
   python -c "
   import re
   h=open('.tmp_guia/guia.html', encoding='utf-8').read()
   h=re.sub(r'data:[a-z/+]+;base64,[A-Za-z0-9+/=]+','IMG',h)
   v=set(re.findall(r'/api/|conta_id|is_deleted|Central Orbital|drizzle|process\.env|localhost|src/lib',h,re.I))
   print(v or 'nenhum vazamento')"
   ```
4. **Confirme a anonimização print a print.** É o passo que mais falha.
5. **Confirme o título gravado no PDF** — o Chrome grava em duas formas (literal `(...)` quando é
   ASCII puro, hexadecimal UTF-16 quando tem acento), então um `grep` de uma só forma dá falso
   "sem título".

## Referências

### O método — leia antes de escrever o guia

- `references/estrutura-e-tom.md` — estrutura das páginas, tom de voz e frases-modelo
- `references/design-system.md` — tokens, tipografia, geometria da página e por que o papel é branco
- `references/captura-de-prints.md` — captura read-only, login, tema, máscara de valores e anonimização
- `references/marca.md` — as duas armadilhas de branding (logo negativo, contraste)

### Deste projeto

- `docs/rbac.md` — as 4 personas e a matriz de permissões — **define de qual papel é o guia**
- `docs/regras-negocio.md` — nichos, presets e coerência de dados
- `docs/design-system.md` — tokens dos dois temas
- `design_handoff/README.md` — handoff completo: tokens, telas, RBAC, nichos
- `assets/marca/LEIA-ME.md` — ativos da marca e o que ainda falta
- `assets/base.css.html` (CSS do documento) · `assets/exemplo-paginas.html` (esqueleto)
- `scripts/` — `preparar-marca.mjs`, `capturar-prints.mjs` + `anonimizar.js`, `montar-guia.mjs`
