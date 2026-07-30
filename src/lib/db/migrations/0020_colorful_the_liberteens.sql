CREATE TABLE "contas_criativos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"chave" text NOT NULL,
	"coluna" text DEFAULT 'producao' NOT NULL,
	"titulo" text NOT NULL,
	"tipo" text NOT NULL,
	"prazo" text DEFAULT '' NOT NULL,
	"campanha" text DEFAULT '' NOT NULL,
	"autor" text DEFAULT '' NOT NULL,
	"autor_iniciais" text DEFAULT '' NOT NULL,
	"legenda" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "criativos_chave_uq" UNIQUE("conta_id","chave")
);
--> statement-breakpoint
ALTER TABLE "contas_criativos" ADD CONSTRAINT "contas_criativos_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "criativos_conta_idx" ON "contas_criativos" USING btree ("conta_id");