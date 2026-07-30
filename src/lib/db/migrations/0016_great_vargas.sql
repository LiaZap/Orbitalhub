CREATE TABLE "contas_trilhas_progresso" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"trilha" text NOT NULL,
	"progresso" integer DEFAULT 0 NOT NULL,
	"concluida_em" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "trilhas_progresso_uq" UNIQUE("conta_id","trilha")
);
--> statement-breakpoint
ALTER TABLE "contas_trilhas_progresso" ADD CONSTRAINT "contas_trilhas_progresso_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "trilhas_progresso_conta_idx" ON "contas_trilhas_progresso" USING btree ("conta_id");