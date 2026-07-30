ALTER TABLE "contas_cobrancas" ADD COLUMN "lembrar_em" timestamp;--> statement-breakpoint
ALTER TABLE "contas_cobrancas" ADD COLUMN "lembrete_status" text DEFAULT 'nenhum' NOT NULL;--> statement-breakpoint
ALTER TABLE "contas_cobrancas" ADD COLUMN "lembrete_enviado_em" timestamp;--> statement-breakpoint
ALTER TABLE "contas_cobrancas" ADD COLUMN "lembrete_job_id" text;