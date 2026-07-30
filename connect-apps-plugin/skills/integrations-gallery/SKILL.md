# Integrations Gallery

Build the integrations gallery screen in Configuracoes — a unified view of all external connections with setup flows and health status.

## When to use

When the user wants to build the integrations/connections page in Settings, or manage the connection lifecycle for external services.

## Steps

1. **Read existing code**
   - `src/lib/services/` — all existing service interfaces
   - `src/app/**/configuracoes/` — settings module screens
   - `docs/rbac.md` — only Dono sees Configuracoes
   - `design_handoff/README.md` — screen specs for Configuracoes

2. **Create the integration registry** at `src/lib/services/integrations/registry.ts`
   ```typescript
   export interface IntegrationConfig {
     id: string
     name: string
     description: string
     icon: string // lucide icon name
     category: 'comunicacao' | 'ecommerce' | 'financeiro' | 'produtividade'
     status: 'conectado' | 'desconectado' | 'erro' | 'configurando'
     requiredEnvVars: string[]
     setupSteps: SetupStep[]
     healthCheck: () => Promise<HealthResult>
   }

   export const INTEGRATIONS: IntegrationConfig[] = [
     { id: 'whatsapp', name: 'WhatsApp Business', category: 'comunicacao', ... },
     { id: 'gmail', name: 'Gmail', category: 'comunicacao', ... },
     { id: 'meta-ads', name: 'Meta Ads', category: 'comunicacao', ... },
     { id: 'bling', name: 'Bling ERP', category: 'financeiro', ... },
     { id: 'nuvemshop', name: 'Nuvem Shop', category: 'ecommerce', ... },
     { id: 'mercadolivre', name: 'Mercado Livre', category: 'ecommerce', ... },
     { id: 'shopee', name: 'Shopee', category: 'ecommerce', ... },
     { id: 'pix', name: 'Pix / Gateway', category: 'financeiro', ... },
     { id: 'google-calendar', name: 'Google Agenda', category: 'produtividade', ... },
   ]
   ```

3. **Create DB table** using `/criar-tabela` skill
   - `integracoes_conexoes` — per-tenant connection status and encrypted credentials reference
   - Columns: `conta_id`, `integracao_id`, `status`, `config_json` (encrypted), `last_health_check`, `connected_at`, `connected_by`
   - All: audit columns, soft delete, multi-tenant

4. **Create server actions** at `src/lib/actions/integracoes.ts`
   ```typescript
   "use server"
   export async function listarIntegracoes() { ... }
   export async function conectarIntegracao(integracaoId: string, credentials: Record<string, string>) { ... }
   export async function desconectarIntegracao(integracaoId: string) { ... }
   export async function testarConexao(integracaoId: string) { ... }
   export async function obterStatusIntegracoes() { ... }
   ```

5. **Build the UI** using `/criar-tela` skill
   - Grid of integration cards with status badge (Conectado verde, Desconectado cinza, Erro vermelho)
   - Filter by category tabs: Todos, Comunicacao, E-commerce, Financeiro, Produtividade
   - Click card -> setup drawer/modal with step-by-step connection flow
   - "Testar conexao" button with live feedback
   - "Desconectar" with destructive confirmation modal
   - Pixel-perfect from `design_handoff/Orbital Hub.dc.html`

6. **Connection flow pattern**
   - Step 1: Explain what the integration does + required permissions
   - Step 2: Input credentials (API key, OAuth redirect, etc.)
   - Step 3: Test connection — show success/error with details
   - Step 4: Configure sync options (frequency, scope)
   - Step 5: Connected — show health status

7. **Health check system**
   - Background job: `integrations:health-check` every 30 min
   - Checks each connected integration's API availability
   - Updates status in DB + shows indicator on gallery
   - Alert on dashboard if any integration has error status

8. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- RBAC: only Dono sees Configuracoes (and therefore integrations gallery)
- NEVER store raw credentials in `config_json` — encrypt at rest
- Desconectar is destructive — confirmation modal required
- All text in pt-BR
- Each integration card follows design system tokens (no shadows, 12px radius, etc.)
- Health check failures logged to audit trail
- Toast feedback for every connection/disconnection/test action
