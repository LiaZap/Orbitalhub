# Bling ERP Setup

Configure Bling V3 API integration for the Orbital Hub e-commerce and financial modules.

## When to use

When the user asks to set up, configure, or connect Bling ERP to the Orbital Hub.

## Steps

1. **Check prerequisites**
   - Read `src/lib/services/bling/` for existing interfaces
   - Read `src/lib/db/schema/` for e-commerce/financial tables
   - Confirm Docker is running

2. **Create the service interface** at `src/lib/services/bling/bling-service.ts`
   ```typescript
   export interface BlingService {
     // Pedidos
     listOrders(filters: OrderFilters, tenantId: string): Promise<PaginatedResult<Order>>
     getOrder(orderId: string, tenantId: string): Promise<Order>
     
     // Produtos
     listProducts(filters: ProductFilters, tenantId: string): Promise<PaginatedResult<Product>>
     getProduct(productId: string, tenantId: string): Promise<Product>
     updateStock(productId: string, quantity: number, tenantId: string): Promise<void>
     
     // Notas Fiscais
     listInvoices(filters: InvoiceFilters, tenantId: string): Promise<PaginatedResult<Invoice>>
     issueInvoice(orderId: string, tenantId: string): Promise<Invoice>
     
     // Financeiro
     listAccounts(tenantId: string): Promise<FinancialAccount[]>
     listTransactions(accountId: string, dateRange: DateRange, tenantId: string): Promise<Transaction[]>
     
     // Contatos
     listContacts(filters: ContactFilters, tenantId: string): Promise<PaginatedResult<Contact>>
     getContact(contactId: string, tenantId: string): Promise<Contact>
   }
   ```

3. **Create the mock** at `src/lib/services/bling/bling-mock.ts`
   - Brazilian product names, BRL prices, CPF/CNPJ formatting
   - Order statuses: Em aberto, Atendido, Cancelado, Em andamento
   - Coherent financial data matching dashboard mocks

4. **Create the live implementation** at `src/lib/services/bling/bling-live.ts`
   - Env vars: `BLING_API_URL`, `BLING_CLIENT_ID`, `BLING_CLIENT_SECRET`, `BLING_ACCESS_TOKEN`
   - OAuth2 refresh token flow
   - Rate limiting: respect Bling's 3 req/s limit
   - Pagination handling

5. **Create the factory** at `src/lib/services/bling/index.ts`

6. **Create DB tables** using `/criar-tabela` skill
   - `ecommerce_pedidos` — synced orders
   - `ecommerce_produtos` — synced products
   - `ecommerce_notas_fiscais` — invoice records
   - All: audit columns, soft delete, `conta_id`, `loja_id` FK

7. **Multi-store support**
   - Each tenant (`conta_id`) can have multiple stores (`lojas`)
   - Each store has its own Bling credentials
   - Financial rollup: store totals must sum to tenant total

8. **Add env vars** to `.env.example`
9. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- NEVER store Bling tokens in code
- ALWAYS filter by `conta_id` + `loja_id` (multi-tenant, multi-store)
- Financial numbers must be coherent across modules
- CPF/CNPJ validation with proper masks
- Currency always BRL
