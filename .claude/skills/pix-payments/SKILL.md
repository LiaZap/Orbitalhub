# Pix Payments

Configure Pix and boleto payment integration for the Orbital Hub Cobrancas and Financeiro modules.

## When to use

When the user wants to integrate Pix, boleto, or payment gateway for billing, invoicing, or collections.

## Steps

1. **Check prerequisites**
   - Read `src/lib/services/` for existing payment interfaces
   - Read `src/lib/db/schema/` for cobrancas/financeiro tables
   - Read `docs/regras-negocio.md` — Cobrancas rules and nicho naming

2. **Create the service interface** at `src/lib/services/payments/payment-service.ts`
   ```typescript
   export interface PaymentService {
     // Pix
     createPixCharge(amount: number, description: string, payerDoc: string, tenantId: string): Promise<PixCharge>
     getPixChargeStatus(txId: string, tenantId: string): Promise<ChargeStatus>
     generatePixQrCode(txId: string, tenantId: string): Promise<QrCodeData>

     // Boleto
     createBoleto(amount: number, dueDate: Date, payerInfo: PayerInfo, tenantId: string): Promise<Boleto>
     getBoletoStatus(boletoId: string, tenantId: string): Promise<ChargeStatus>

     // Common
     listCharges(filters: ChargeFilters, tenantId: string): Promise<PaginatedResult<Charge>>
     cancelCharge(chargeId: string, tenantId: string): Promise<void>
     refund(chargeId: string, amount: number, tenantId: string): Promise<RefundResult>

     // Webhook
     handleWebhook(payload: unknown): Promise<WebhookResult>
   }
   ```

3. **Create mock and live implementations**
   - Mock: generates fake QR codes, simulates payment after 5s delay, realistic statuses
   - Live: integrates with payment gateway (EFI/Gerencianet, Asaas, or Mercado Pago)
   - Env vars: `PAYMENT_GATEWAY`, `PAYMENT_CLIENT_ID`, `PAYMENT_CLIENT_SECRET`, `PAYMENT_PIX_KEY`
   - Factory: mock by default, live by env var

4. **Create server actions** at `src/lib/actions/cobrancas.ts`
   ```typescript
   "use server"
   export async function criarCobrancaPix(valor: number, descricao: string, pagadorDoc: string) { ... }
   export async function criarBoleto(valor: number, vencimento: Date, pagador: DadosPagador) { ... }
   export async function consultarStatusCobranca(cobrancaId: string) { ... }
   export async function cancelarCobranca(cobrancaId: string) { ... }
   export async function estornarCobranca(cobrancaId: string, valor: number) { ... }
   export async function enviarLembreteCobranca(cobrancaId: string, canal: 'whatsapp' | 'email') { ... }
   ```

5. **Create DB tables** using `/criar-tabela` skill
   - `cobrancas` — charges with `conta_id`, type (pix/boleto), status, amount, due date
   - `cobrancas_pagamentos` — payment events (confirmed, refunded, etc.)
   - All: audit columns, soft delete, multi-tenant

6. **Webhook receiver** at `src/app/api/webhooks/payments/route.ts`
   - Pix: instant payment confirmation
   - Boleto: payment/registration/expiration events
   - Validate webhook signatures per gateway
   - Update charge status + notify user (toast + optional WhatsApp)

7. **Integration with Cobrancas module**
   - Generate Pix QR code inline in cobranca detail
   - "Copiar Pix copia-e-cola" button
   - "Gerar boleto" with PDF download
   - Reminder: "Cobrar por WhatsApp" sends payment link via WhatsApp service
   - Nicho-aware labels: use tenant preset name (e.g., "Mensalidades" for escola)

8. **Financial reconciliation**
   - Payments feed into Financeiro module as "Entradas"
   - Auto-match payment to cobranca by txId/boletoId
   - Numbers must stay coherent with dashboard mocks

9. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- NEVER store PIX keys or gateway secrets in code
- ALWAYS filter by `conta_id` (multi-tenant)
- ALWAYS validate CPF/CNPJ of payer (Zod + regex)
- Currency always BRL with `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`
- Cancelar/Estornar are destructive — confirmation modal required
- Cobranca labels come from nicho preset (never hardcode "Cobrancas")
- RBAC: only Dono sees Cobrancas module
- Reminders via WhatsApp use the WhatsApp service interface
