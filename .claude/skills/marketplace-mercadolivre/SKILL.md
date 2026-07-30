# Mercado Livre Marketplace

Configure Mercado Livre API integration for multi-marketplace e-commerce in the Orbital Hub.

## When to use

When the user asks to set up, configure, or connect Mercado Livre to the Orbital Hub e-commerce module.

## Steps

1. **Check prerequisites**
   - Read `src/lib/services/marketplaces/types.ts` for shared types (create if missing)
   - Read `src/lib/services/bling/` — Bling may already sync ML orders
   - Read `src/lib/db/schema/` for existing marketplace tables

2. **Create the service interface** at `src/lib/services/marketplaces/mercadolivre/ml-service.ts`
   ```typescript
   export interface MercadoLivreService {
     listProducts(storeId: string, tenantId: string): Promise<PaginatedResult<MarketplaceProduct>>
     getProduct(mlbId: string, storeId: string, tenantId: string): Promise<MarketplaceProduct>
     listOrders(storeId: string, filters: OrderFilters, tenantId: string): Promise<PaginatedResult<MarketplaceOrder>>
     getOrder(orderId: string, storeId: string, tenantId: string): Promise<MarketplaceOrder>
     getShipment(shipmentId: string, tenantId: string): Promise<Shipment>
     listQuestions(productId: string, tenantId: string): Promise<Question[]>
     answerQuestion(questionId: string, answer: string, tenantId: string): Promise<void>
     getSellerReputation(tenantId: string): Promise<SellerReputation>
   }
   ```

3. **Create mock and live implementations**
   - Mock: Brazilian products with MLB IDs, Mercado Envios statuses, seller reputation
   - Live: Mercado Livre API v2 with OAuth2
   - Env vars: `ML_APP_ID`, `ML_APP_SECRET`, `ML_ACCESS_TOKEN`, `ML_REFRESH_TOKEN`
   - Factory: mock by default

4. **ML-specific features**
   - Perguntas e respostas (Q&A) — maps to Conversas module
   - Mercado Envios tracking — shipment status in order detail
   - Seller reputation metrics — feeds into Painel dashboard
   - Anuncios ML — listing management

5. **Create server actions** at `src/lib/actions/marketplace-ml.ts`
   ```typescript
   "use server"
   export async function sincronizarProdutosML(lojaId: string) { ... }
   export async function sincronizarPedidosML(lojaId: string) { ... }
   export async function responderPerguntaML(perguntaId: string, resposta: string) { ... }
   export async function consultarReputacaoML(lojaId: string) { ... }
   ```

6. **Sync jobs** using BullMQ
   - `ml:sync-orders` — every 5 min
   - `ml:sync-products` — every 15 min
   - `ml:sync-questions` — every 2 min (Q&A SLA matters)
   - `ml:sync-shipments` — every 10 min

7. **Webhook/notification receiver** at `src/app/api/webhooks/mercadolivre/route.ts`
   - Order notifications, question notifications, shipment updates
   - Validate with ML notification signature

8. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- NEVER store API tokens in code
- ALWAYS filter by `conta_id` + `loja_id`
- Use shared `MarketplaceProduct`/`MarketplaceOrder` types from `marketplaces/types.ts`
- Q&A response time is critical — ML penalizes slow answers
- Shipment statuses mapped to: Pendente, Coletado, Em transito, Entregue, Devolvido
- Currency always BRL, locale pt-BR
- ML product IDs use MLB prefix (e.g., MLB1234567890)
