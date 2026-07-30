CREATE TABLE "contas_agenda" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"conversa_id" uuid,
	"titulo" text NOT NULL,
	"inicia_em" timestamp NOT NULL,
	"duracao_min" integer DEFAULT 30 NOT NULL,
	"tipo" text DEFAULT 'follow' NOT NULL,
	"pessoa" text NOT NULL,
	"lembrete" text DEFAULT '' NOT NULL,
	"local" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contas_agenda" ADD CONSTRAINT "contas_agenda_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_agenda" ADD CONSTRAINT "contas_agenda_conversa_id_contas_conversas_id_fk" FOREIGN KEY ("conversa_id") REFERENCES "public"."contas_conversas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "agenda_conta_idx" ON "contas_agenda" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "agenda_conta_inicia_idx" ON "contas_agenda" USING btree ("conta_id","inicia_em");