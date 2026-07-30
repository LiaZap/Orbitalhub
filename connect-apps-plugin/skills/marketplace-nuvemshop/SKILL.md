# Nuvem Shop Marketplace

Configure Nuvem Shop (Tiendanube) API integration for multi-marketplace e-commerce in the Orbital Hub.

## When to use

When the user asks to set up, configure, or connect Nuvem Shop to the Orbital Hub e-commerce module.

## Steps

1. **Check prerequisites**
   - Read `src/lib/services/` for existing marketplace interfaces
   - Read `src/lib/db/schema/` for e-commerce tables
   - Check if Bling service exists (Bling may already sync Nuvem Shop orders)

2. **Create the service interface** at `src/lib/services/marketplaces/nuvemshop/nuvemshop-service.ts`
   ```typescript
   export interface NuvemShopService {
     listProducts(storeId: string, tenantId: string): Promise<PaginatedResult<MarketplaceProduct>>
     syncProduct(productId: string, storeId: string, tenantId: string): Promise<SyncResult>
     listOrders(storeId: string, filters: OrderFilters, tenantId: string): Promise<PaginatedResult<MarketplaceOrder>>
     getOrder(orderId: string, storeId: string, tenantId: string): Promise<MarketplaceOrder>
     updateStock(productId: string, quantity: number, storeId: string, tenantId: string): Promise<void>
     getStoreInfo(storeId: string, tenantId: string): Promise<StoreInfo>
   }
   ```

3. **Create mock and live implementations**
   - Mock: Brazilian product catalog, BRL prices, realistic order statuses
   - Live: Nuvem Shop API v1 with OAuth2 authentication
   - Env vars: `NUVEMSHOP_APP_ID`, `NUVEMSHOP_APP_SECRET`, `NUVEMSHOP_ACCESS_TOKEN`
   - Factory: mock by default

4. **Shared marketplace types** at `src/lib/services/marketplaces/types.ts`
   ```typescript
   // Common types reused across all marketplace integrations
   export interface MarketplaceProduct { id: string; sku: string; title: string; price: number; stock: number; marketplace: string; ... }
   export interface MarketplaceOrder { id: string; marketplace: string; status: string; total: number; ... }
   export type MarketplaceName = 'nuvemshop' | 'mercadolivre' | 'shopee' | 'tiktok'
   ```

5. **Create server actions** at `src/lib/actions/marketplace-nuvemshop.ts`
   ```typescript
   "use server"
   export async function sincronizarProdutosNuvemShop(lojaId: string) { ... }
   export async function sincronizarPedidosNuvemShop(lojaId: string) { ... }
   export async function atualizarEstoqueNuvemShop(produtoId: string, quantidade: number) { ... }
   ```

6. **Create DB tables** using `/criar-tabela` skill (if not already from Bling)
   - `marketplace_conexoes` — store credentials per marketplace per `loja_id`
   - `marketplace_produtos_sync` — product mapping between Hub and marketplace
   - All: audit columns, soft delete, `conta_id` + `loja_id` FKs

7. **Webhook receiver** at `src/app/api/webhooks/nuvemshop/route.ts`
   - Order created/updated, product updated, stock changed
   - Validate webhook authenticity

8. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- NEVER store API tokens in code
- ALWAYS filter by `conta_id` + `loja_id` (multi-tenant, multi-store)
- Use shared `MarketplaceProduct`/`MarketplaceOrder` types — all marketplaces normalize to the same shape
- Stock sync: Bling is source of truth when both Bling and Nuvem Shop are connected
- Currency always BRL
- Order statuses mapped to Hub standard: Pendente, Pago, Enviado, Entregue, Cancelado
