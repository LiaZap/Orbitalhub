CREATE TABLE "contas_campanhas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"chave" text NOT NULL,
	"nome" text NOT NULL,
	"status" text DEFAULT 'Ativa' NOT NULL,
	"investimento_centavos" integer DEFAULT 0 NOT NULL,
	"leads" integer DEFAULT 0 NOT NULL,
	"tendencia" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "campanhas_chave_uq" UNIQUE("conta_id","chave")
);
--> statement-breakpoint
ALTER TABLE "contas_campanhas" ADD CONSTRAINT "contas_campanhas_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "campanhas_conta_idx" ON "contas_campanhas" USING btree ("conta_id");