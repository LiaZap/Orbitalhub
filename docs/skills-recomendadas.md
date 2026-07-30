# Skills Recomendadas — Pesquisa Internet/GitHub (jul/2026)

Pesquisa das melhores skills para robustecer o Orbital Hub
(Next.js + TS + Drizzle + PostgreSQL + design system estrito).
URLs verificadas na data da pesquisa.

## Aviso de seguranca (antes de instalar qualquer skill)

Auditoria de 2026 sobre 22.511 skills de marketplaces encontrou ~6,3
problemas por skill e **prompt injection em 36%** das testadas.
Regra: instalar SO de autores nomeados/verificados (Anthropic, Vercel,
repos com codigo lido) e LER o SKILL.md antes de copiar. Nunca instalar
em massa de catalogos raspados (ex.: skillsmp.com — usar so como busca).

## Top 10 para este projeto

| # | Recurso | Origem | Por que |
|---|---------|--------|---------|
| 1 | [anthropics/skills](https://github.com/anthropics/skills) — `skill-creator`, `frontend-design`, `webapp-testing` | Oficial Anthropic | Spec + template de SKILL.md; `frontend-design` evita UI generica de IA; `webapp-testing` (Playwright) para validar as telas |
| 2 | [Guia oficial de autoria de skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) | Oficial | Blueprint para nossas skills: frontmatter, progressive disclosure, scripts empacotados |
| 3 | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) — `react-best-practices`, `web-design-guidelines`, `composition-patterns` | Vercel Labs | Melhores skills de Next.js/React que existem (40+ regras de performance ranqueadas por impacto) |
| 4 | [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official) — code-review, security | Oficial | Review em 6 passes + linter de seguranca via hooks (mesma filosofia dos nossos pre-write-guard) |
| 5 | [obra/superpowers](https://github.com/obra/superpowers) | Comunidade (top) | Metodologia: brainstorm -> design doc -> plano -> TDD -> review. Combina com nossa cultura de compliance |
| 6 | [honra-io/drizzle-best-practices](https://github.com/honra-io/drizzle-best-practices) | Comunidade | Unica skill dedicada a Drizzle com references/ sob demanda. NAO cobre soft delete/multi-tenant — nossas regras ficam por cima |
| 7 | [wsimmonds/claude-nextjs-skills](https://github.com/wsimmonds/claude-nextjs-skills) | Comunidade | Comprovada por evals (+44pp em App Router): server/client components, anti-patterns |
| 8 | [Mindrally/skills](https://github.com/Mindrally/skills) | Comunidade | 240+ skills; garimpar `drizzle-orm`, `postgresql-best-practices`, `typescript`. Qualidade varia — escolher a dedo |
| 9 | [mattbx/shadcn-skills](https://github.com/mattbx/shadcn-skills) + [plugin87/ux-ui-agent-skills](https://github.com/plugin87/ux-ui-agent-skills) | Comunidade | Descoberta/review de componentes shadcn + design tokens DTCG e WCAG 2.2 |
| 10 | [hesreallyhim/awesome-claude-code](https://github.com/hesreallyhim/awesome-claude-code) | Comunidade | Lista canonica para descoberta continua (hooks, CLAUDE.md, orquestracao) |

## Comandos de instalacao

```bash
# 1. Skills oficiais Anthropic (dentro do Claude Code)
/plugin install example-skills@anthropic-agent-skills

# 2. Vercel Labs (react-best-practices, web-design-guidelines...)
npx skills add vercel-labs/agent-skills

# 3. Superpowers (metodologia TDD/plan/review)
/plugin install superpowers@claude-plugins-official

# 4. Drizzle best practices — copiar a pasta da skill do repo para
#    .claude/skills/ (ler o SKILL.md antes)
git clone https://github.com/honra-io/drizzle-best-practices
```

## Conclusoes-chave da pesquisa

1. **Nenhuma skill pronta cobre nossas regras** (soft delete + colunas de
   auditoria + optimistic locking + multi-tenant). O padrao vencedor e
   exatamente o que ja temos: skills proprias + hooks bloqueantes +
   check-compliance. A pesquisa valida essa arquitetura como estado da arte.
2. **Camadas** (consenso 2026): CLAUDE.md fino (invariantes, < ~200 linhas)
   -> skills (procedimentos, carregados sob demanda) -> hooks (enforcement
   duro) -> scripts (validacao verificavel por maquina).
3. **Autoria de skills** (guia oficial): descricao em 3a pessoa com gatilhos,
   SKILL.md < 500 linhas, `references/` um nivel de profundidade, scripts
   empacotados para operacoes frageis, 3+ avaliacoes por skill.
4. Skills de terceiros complementam (React/Next/Drizzle genericos);
   as regras do Orbital Hub sempre prevalecem sobre elas.
