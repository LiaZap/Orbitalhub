# WhatsApp Setup

Configure WhatsApp Business API integration for the Orbital Hub tenant.

## When to use

When the user asks to set up, configure, or connect WhatsApp to the Orbital Hub.

## Steps

1. **Check prerequisites**
   - Read `src/lib/services/whatsapp/` to see if a service interface already exists
   - Read `src/lib/db/schema/` for any existing WhatsApp-related tables
   - Verify Docker is running (`docker compose ps`)

2. **Create or update the service interface** at `src/lib/services/whatsapp/whatsapp-service.ts`
   ```typescript
   export interface WhatsAppService {
     sendMessage(to: string, body: string, tenantId: string): Promise<MessageResult>
     sendTemplate(to: string, templateName: string, params: Record<string, string>, tenantId: string): Promise<MessageResult>
     getMessageStatus(messageId: string, tenantId: string): Promise<MessageStatus>
     registerWebhook(callbackUrl: string, tenantId: string): Promise<void>
   }
   ```

3. **Create the mock implementation** at `src/lib/services/whatsapp/whatsapp-mock.ts`
   - Must implement the same interface with realistic delays and responses
   - Log all calls for development visibility
   - Return typed mock data consistent with `src/lib/mocks/`

4. **Create the live implementation** at `src/lib/services/whatsapp/whatsapp-live.ts`
   - Uses environment variables: `WHATSAPP_API_URL`, `WHATSAPP_API_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`
   - Never hardcode credentials
   - Validate all inputs at the boundary (Zod)
   - Include retry logic with exponential backoff

5. **Create the factory** at `src/lib/services/whatsapp/index.ts`
   ```typescript
   export function getWhatsAppService(): WhatsAppService {
     if (process.env.WHATSAPP_API_TOKEN) return new WhatsAppLiveService()
     return new WhatsAppMockService()
   }
   ```

6. **Create DB tables** (if needed) using `/criar-tabela` skill
   - `mensagens_whatsapp` — message log with `conta_id`, `conversa_id`, direction, status, timestamps
   - Follow all DB rules: audit columns, soft delete, FK restrict, multi-tenant

7. **Add env vars** to `.env.example` (never `.env`)

8. **Run compliance check**: `node scripts/check-compliance.mjs`

## Rules

- NEVER store API tokens in code — always env vars
- ALWAYS filter by `conta_id` (multi-tenant)
- ALWAYS use the service interface pattern (mock + live)
- Mock is the default; live only activates when env vars are set
