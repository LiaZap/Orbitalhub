# Google Gmail

Wire up Gmail MCP tools with Orbital Hub for email notifications, invoice sending, and contact communication.

## When to use

When the user wants to integrate Gmail with the Hub for sending emails, invoice notifications, or contact communication.

## Prerequisites

The Gmail MCP tools are available after authentication:
- `mcp__claude_ai_Gmail__authenticate`
- `mcp__claude_ai_Gmail__complete_authentication`

## Steps

1. **Read existing code**
   - `src/lib/services/` — existing service patterns
   - `src/lib/actions/` — existing server action patterns
   - `src/lib/db/schema/` — any email-related tables
   - `docs/rbac.md` — who can send emails

2. **Create the service interface** at `src/lib/services/gmail/gmail-service.ts`
   ```typescript
   export interface GmailService {
     sendEmail(to: string, subject: string, body: string, tenantId: string): Promise<EmailResult>
     sendInvoiceEmail(invoiceId: string, tenantId: string): Promise<EmailResult>
     sendBulkEmail(recipients: string[], subject: string, body: string, tenantId: string): Promise<BulkEmailResult>
     getEmailStatus(emailId: string, tenantId: string): Promise<EmailStatus>
   }
   ```

3. **Create mock and live implementations**
   - Mock: logs all emails, returns realistic response objects
   - Live: wraps Gmail MCP tools or Google API with OAuth2
   - Factory at `src/lib/services/gmail/index.ts` — mock by default

4. **Create server actions** at `src/lib/actions/email.ts`
   ```typescript
   "use server"
   export async function enviarEmail(destinatario: string, assunto: string, corpo: string) { ... }
   export async function enviarFaturaEmail(faturaId: string) { ... }
   export async function enviarCobrancaEmail(cobrancaId: string) { ... }
   ```

5. **Queue integration** (for bulk and scheduled emails)
   - BullMQ worker at `src/lib/queues/email-worker.ts`
   - Jobs: `email:send`, `email:invoice`, `email:bulk`, `email:reminder`

6. **Create DB table** using `/criar-tabela` skill
   - `emails_enviados` — log with `conta_id`, recipient, subject, status, timestamps
   - All: audit columns, soft delete, multi-tenant

7. **Template system**
   - Email templates at `src/lib/services/gmail/templates/`
   - Templates: fatura, cobranca-vencimento, lembrete-agenda, boas-vindas
   - All text in pt-BR, tenant branding (logo, colors from white-label config)

8. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- NEVER store OAuth tokens in code — always env vars or encrypted DB
- ALWAYS filter by `conta_id` (multi-tenant)
- RBAC: Dono/Gestor can send; Vendedor only to own contacts
- Email content must use tenant branding (white-label)
- Bulk send requires confirmation modal + rate limiting
- All emails logged to audit trail
