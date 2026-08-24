# Google Calendar

Wire up Google Calendar MCP tools with Orbital Hub's agenda module.

## When to use

When the user wants to integrate Google Calendar with the Hub's scheduling/agenda features.

## Prerequisites

The Google Calendar MCP tools are already available:
- `mcp__claude_ai_Google_Calendar__list_events`
- `mcp__claude_ai_Google_Calendar__create_event`
- `mcp__claude_ai_Google_Calendar__update_event`
- `mcp__claude_ai_Google_Calendar__delete_event`
- `mcp__claude_ai_Google_Calendar__search_events`
- `mcp__claude_ai_Google_Calendar__suggest_time`

## Steps

1. **Read existing code**
   - `src/app/**/agenda/` — agenda module screens
   - `src/lib/actions/` — existing actions
   - `src/lib/db/schema/` — agenda tables
   - `docs/rbac.md` — who sees what in Agenda

2. **Create the service interface** at `src/lib/services/google-calendar/calendar-service.ts`
   ```typescript
   export interface CalendarService {
     listEvents(userId: string, dateRange: DateRange, tenantId: string): Promise<CalendarEvent[]>
     createEvent(event: NewEvent, userId: string, tenantId: string): Promise<CalendarEvent>
     updateEvent(eventId: string, updates: Partial<CalendarEvent>, tenantId: string): Promise<CalendarEvent>
     cancelEvent(eventId: string, tenantId: string): Promise<void>
     suggestTime(participants: string[], duration: number, tenantId: string): Promise<TimeSlot[]>
   }
   ```

3. **Create mock and live implementations**
   - Mock: returns realistic Brazilian business hours events
   - Live: wraps the Google Calendar MCP tools or direct API

4. **Create server actions** at `src/lib/actions/agenda.ts`
   ```typescript
   "use server"
   export async function listarEventos(periodo: DateRange) { ... }
   export async function criarEvento(dados: NovoEvento) { ... }
   export async function cancelarEvento(eventoId: string) { ... }
   export async function sugerirHorario(participantes: string[], duracao: number) { ... }
   ```

5. **Two-way sync**
   - Hub events -> Google Calendar
   - Google Calendar changes -> Hub (via webhook or polling)
   - Conflict: Google Calendar wins for external events, Hub wins for Hub-created

6. **RBAC enforcement**
   - Dono/Gestor: see all team calendars
   - Vendedor: only own calendar
   - All filtered by `conta_id`

7. **Run compliance**: `node scripts/check-compliance.mjs`

## Rules

- RBAC: Vendedor sees only own agenda
- Timezone: use tenant's configured timezone (default America/Sao_Paulo)
- UI labels in pt-BR
- Cancel event = soft delete (never hard delete from Hub DB)
