ALTER TABLE "contas_agenda" ADD COLUMN "lembrete_offset_min" integer;--> statement-breakpoint
ALTER TABLE "contas_agenda" ADD COLUMN "lembrete_whatsapp" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "contas_agenda" ADD COLUMN "lembrete_sistema" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "contas_agenda" ADD COLUMN "lembrar_em" timestamp;--> statement-breakpoint
ALTER TABLE "contas_agenda" ADD COLUMN "lembrete_status" text DEFAULT 'nenhum' NOT NULL;--> statement-breakpoint
ALTER TABLE "contas_agenda" ADD COLUMN "lembrete_enviado_em" timestamp;--> statement-breakpoint
ALTER TABLE "contas_agenda" ADD COLUMN "lembrete_job_id" text;