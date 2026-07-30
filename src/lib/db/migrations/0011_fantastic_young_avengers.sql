CREATE TABLE "contas_folha" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"iniciais" text NOT NULL,
	"cargo" text NOT NULL,
	"cor" text DEFAULT 'var(--primario)' NOT NULL,
	"salario_base_centavos" integer DEFAULT 0 NOT NULL,
	"loja" text NOT NULL,
	"vendedor_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contas_folha" ADD CONSTRAINT "contas_folha_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "folha_conta_idx" ON "contas_folha" USING btree ("conta_id");