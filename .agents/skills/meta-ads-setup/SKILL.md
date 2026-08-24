# Meta Ads Setup

Configure Meta (Facebook/Instagram) Ads API integration for the Orbital Hub tenant.

## When to use

When the user asks to set up, configure, or connect Meta Ads to the Orbital Hub.

## Steps

1. **Check prerequisites**
   - Read `src/lib/services/meta-ads/` for existing interfaces
   - Read `src/lib/db/schema/` for ads-related tables
   - Confirm the stack is running (`docker compose ps`)

2. **Create the service interface** at `src/lib/services/meta-ads/meta-ads-service.ts`
   ```typescript
   export interface MetaAdsService {
     listCampaigns(adAccountId: string, tenantId: string): Promise<Campaign[]>
     getCampaignInsights(campaignId: string, dateRange: DateRange, tenantId: string): Promise<CampaignInsights>
     listAdSets(campaignId: string, tenantId: string): Promise<AdSet[]>
     listAds(adSetId: string, tenantId: string): Promise<Ad[]>
     getAdCreative(adId: string, tenantId: string): Promise<AdCreative>
     pauseCampaign(campaignId: string, tenantId: string): Promise<void>
     resumeCampaign(campaignId: string, tenantId: string): Promise<void>
   }
   ```

3. **Create the mock implementation** at `src/lib/services/meta-ads/meta-ads-mock.ts`
   - Return realistic Brazilian market data (BRL currency, Brazilian city targeting)
   - Mock metrics must be coherent: impressions > clicks > conversions
   - Use data consistent with `src/lib/mocks/`

4. **Create the live implementation** at `src/lib/services/meta-ads/meta-ads-live.ts`
   - Env vars: `META_APP_ID`, `META_APP_SECRET`, `META_ACCESS_TOKEN`
   - Uses Meta Marketing API v21.0+
   - Rate limiting aware (respect `x-business-use-case-usage` headers)

5. **Create the factory** at `src/lib/services/meta-ads/index.ts`
   - Mock by default, live when env vars are present

6. **Create DB tables** using `/criar-tabela` skill
   - `anuncios_campanhas` — cached campaign data per tenant
   - `anuncios_metricas` — daily snapshots of campaign metrics
   - All tables: audit columns, soft delete, `conta_id` FK

7. **Add env vars** to `.env.example`

8. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- NEVER store Meta tokens in code
- ALWAYS filter by `conta_id` (multi-tenant)
- RBAC: only Dono sees the Anuncios module (Gestor/Vendedor cannot access)
- Currency always BRL, locale pt-BR
- Mock data coherent with dashboard numbers
