# Meta Ads Campaign

Create or enhance server actions and UI for managing Meta Ads campaigns from the Orbital Hub.

## When to use

When the user wants to build the campaign management screens, reporting dashboards, or ad creative approval flow.

## Steps

1. **Read existing code**
   - `src/lib/services/meta-ads/` — service interface
   - `src/lib/actions/` — server action patterns
   - `design_handoff/README.md` — screen specs for Anuncios module
   - `docs/rbac.md` — who can access Anuncios

2. **Create server actions** at `src/lib/actions/anuncios.ts`
   ```typescript
   "use server"
   // session + permission("anuncios:ver") + tenant check
   export async function listarCampanhas() { ... }
   export async function obterInsightsCampanha(campaignId: string, periodo: DateRange) { ... }
   export async function pausarCampanha(campaignId: string) { ... }
   export async function retomarCampanha(campaignId: string) { ... }
   ```

3. **Build the UI** using `/criar-tela` skill
   - Campaign list with status badges (Ativa, Pausada, Encerrada)
   - Campaign detail with Recharts metrics (impressoes, cliques, conversoes, custo)
   - Creative preview cards
   - All pixel-perfect from `design_handoff/Orbital Hub.dc.html`

4. **Metrics dashboard integration**
   - Feed campaign metrics into the main Painel dashboard cards
   - Numbers must be coherent: total ad spend matches Financeiro module

5. **Creative approval flow**
   - Tie into existing creative approval: agency sends -> Dono approves
   - Log: "Aprovado por {nome} em {data}"

6. **Run tests and compliance**

## Rules

- RBAC: Anuncios visible ONLY to Dono
- Currency: BRL with `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`
- Charts: Recharts only, follow design system tokens
- Destructive actions (pause campaign): confirmation modal
