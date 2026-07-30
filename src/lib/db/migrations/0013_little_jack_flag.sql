CREATE TABLE "contas_vendedores" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"chave" text NOT NULL,
	"nome" text NOT NULL,
	"iniciais" text NOT NULL,
	"cor" text DEFAULT 'var(--primario)' NOT NULL,
	"funcao" text DEFAULT 'Vendedor' NOT NULL,
	"desde" text DEFAULT '' NOT NULL,
	"conversas" integer DEFAULT 0 NOT NULL,
	"primeira_resposta_seg" integer DEFAULT 0 NOT NULL,
	"conversoes" integer DEFAULT 0 NOT NULL,
	"vendas_centavos" integer DEFAULT 0 NOT NULL,
	"meta_centavos" integer DEFAULT 0 NOT NULL,
	"tendencia" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "vendedores_chave_uq" UNIQUE("conta_id","chave")
);
--> statement-breakpoint
ALTER TABLE "contas_vendedores" ADD CONSTRAINT "contas_vendedores_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "vendedores_conta_idx" ON "contas_vendedores" USING btree ("conta_id");