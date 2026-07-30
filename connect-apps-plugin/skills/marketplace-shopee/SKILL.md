# Shopee Marketplace

Configure Shopee API integration for multi-marketplace e-commerce in the Orbital Hub.

## When to use

When the user asks to set up, configure, or connect Shopee to the Orbital Hub e-commerce module.

## Steps

1. **Check prerequisites**
   - Read `src/lib/services/marketplaces/types.ts` for shared types
   - Read `src/lib/services/bling/` — Bling may already sync Shopee orders
   - Read `src/lib/db/schema/` for existing marketplace tables

2. **Create the service interface** at `src/lib/services/marketplaces/shopee/shopee-service.ts`
   ```typescript
   export interface ShopeeService {
     listProducts(shopId: string, tenantId: string): Promise<PaginatedResult<MarketplaceProduct>>
     getProduct(itemId: number, shopId: string, tenantId: string): Promise<MarketplaceProduct>
     listOrders(shopId: string, filters: OrderFilters, tenantId: string): Promise<PaginatedResult<MarketplaceOrder>>
     getOrder(orderSn: string, shopId: string, tenantId: string): Promise<MarketplaceOrder>
     getShippingDocument(orderSn: string, tenantId: string): Promise<ShippingDoc>
     updateStock(itemId: number, stock: number, shopId: string, tenantId: string): Promise<void>
     getShopPerformance(shopId: string, tenantId: string): Promise<ShopPerformance>
   }
   ```

3. **Create mock and live implementations**
   - Mock: Brazilian products, BRL, Shopee-style order statuses
   - Live: Shopee Open Platform API v2
   - Env vars: `SHOPEE_PARTNER_ID`, `SHOPEE_PARTNER_KEY`, `SHOPEE_SHOP_ID`, `SHOPEE_ACCESS_TOKEN`
   - Auth: HMAC-SHA256 signed requests
   - Factory: mock by default

4. **Shopee-specific features**
   - Chat integration — Shopee chat messages map to Conversas
   - Shopee Envios — logistics tracking
   - Shop performance/penalties dashboard
   - Vouchers and promotions management

5. **Create server actions** at `src/lib/actions/marketplace-shopee.ts`
   ```typescript
   "use server"
   export async function sincronizarProdutosShopee(lojaId: string) { ... }
   export async function sincronizarPedidosShopee(lojaId: string) { ... }
   export async function gerarEtiquetaShopee(pedidoSn: string) { ... }
   export async function consultarPerformanceShopee(lojaId: string) { ... }
   ```

6. **Sync jobs** using BullMQ
   - `shopee:sync-orders` — every 5 min
   - `shopee:sync-products` — every 15 min
   - `shopee:sync-logistics` — every 10 min

7. **Webhook receiver** at `src/app/api/webhooks/shopee/route.ts`
   - Push notifications: order status, logistics updates
   - Validate with HMAC signature

8. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- NEVER store API keys in code
- ALWAYS filter by `conta_id` + `loja_id`
- Use shared `MarketplaceProduct`/`MarketplaceOrder` types
- Shopee uses numeric item IDs and string order SNs — handle both
- Rate limit: respect Shopee's per-endpoint limits
- Currency always BRL
- Order statuses mapped to Hub standard: Pendente, Pago, Enviado, Entregue, Cancelado
