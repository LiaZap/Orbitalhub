# Bling Sync

Implement data synchronization between Bling ERP and Orbital Hub (orders, products, invoices, financials).

## When to use

When the user wants to build sync jobs, webhooks, or real-time data flow between Bling and the Hub.

## Steps

1. **Read existing code**
   - `src/lib/services/bling/` — service interface
   - `src/lib/queues/` — existing BullMQ workers
   - `src/lib/db/schema/` — e-commerce tables

2. **Create sync jobs** using BullMQ (Redis port 6380)
   At `src/lib/queues/bling-sync-worker.ts`:
   ```typescript
   // Job types:
   // bling:sync-orders    — pull new/updated orders
   // bling:sync-products  — pull product catalog + stock
   // bling:sync-invoices  — pull issued NFe/NFCe
   // bling:sync-financial — pull financial transactions
   ```

3. **Create server actions** at `src/lib/actions/bling.ts`
   ```typescript
   "use server"
   export async function sincronizarPedidos(lojaId: string) { ... }
   export async function sincronizarProdutos(lojaId: string) { ... }
   export async function sincronizarEstoque(lojaId: string) { ... }
   export async function emitirNotaFiscal(pedidoId: string) { ... }
   ```

4. **Webhook receiver** (for real-time updates)
   - API route at `src/app/api/webhooks/bling/route.ts`
   - Validate webhook signature
   - Process: order status changes, stock updates, invoice status
   - Always associate with correct `conta_id` + `loja_id`

5. **Conflict resolution**
   - Bling is source of truth for orders and invoices
   - Hub is source of truth for CRM data
   - Stock: last-write-wins with timestamp comparison
   - Log all conflicts to audit trail

6. **Schedule recurring syncs**
   - Orders: every 5 minutes
   - Products/Stock: every 15 minutes
   - Financial: every hour
   - Full reconciliation: daily at 3 AM

7. **Dashboard integration**
   - Sync status indicator on e-commerce screens
   - Last sync timestamp per store
   - Error count and retry mechanism

8. **Run tests and compliance**

## Rules

- NEVER delete local data during sync — mark conflicts, let user resolve
- ALWAYS log sync operations to audit trail
- Multi-store: sync each `loja_id` independently
- Rate limit: max 3 req/s to Bling API
- Webhook endpoint must validate signatures before processing
