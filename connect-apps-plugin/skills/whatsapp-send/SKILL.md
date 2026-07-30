# WhatsApp Send

Create or enhance server actions for sending WhatsApp messages from the Orbital Hub.

## When to use

When the user wants to implement sending WhatsApp messages, templates, or bulk campaigns.

## Steps

1. **Read existing code**
   - `src/lib/services/whatsapp/` — the service interface
   - `src/lib/actions/` — existing server action patterns
   - `src/lib/db/schema/` — message tables

2. **Create the server action** at `src/lib/actions/whatsapp.ts`
   Follow the project's server action pattern:
   ```typescript
   "use server"
   import { getSession } from "@/lib/auth/session"
   import { checkPermission } from "@/lib/auth/rbac"
   import { getWhatsAppService } from "@/lib/services/whatsapp"
   
   export async function enviarMensagemWhatsApp(formData: FormData) {
     const session = await getSession()
     if (!session) throw new Error("Nao autenticado")
     await checkPermission(session, "conversas:enviar")
     
     // Validate input with Zod
     // Get service instance
     // Send message
     // Log to DB with conta_id + modified_by
     // Return result
   }
   ```

3. **Implement these actions**:
   - `enviarMensagemWhatsApp` — single message to a contact
   - `enviarTemplateWhatsApp` — send a pre-approved template
   - `agendarLembreteWhatsApp` — schedule via BullMQ queue (Redis)
   - `buscarStatusMensagem` — check delivery status

4. **Queue integration** (for scheduled messages)
   - Create a BullMQ worker at `src/lib/queues/whatsapp-worker.ts`
   - Use Redis on port 6380 (as per docker-compose)
   - Jobs: `whatsapp:send`, `whatsapp:reminder`

5. **Validation**: all inputs validated with Zod schemas at `src/lib/validators/whatsapp.ts`

6. **Run tests**: `npm test`
7. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- UI text in pt-BR, no technical jargon
- Every action: session + permission + tenant check BEFORE any query
- Toast feedback for every user action
- Destructive actions (bulk send) require confirmation modal
- RBAC: Vendedor sees only own conversations + unassigned
