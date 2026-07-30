CREATE TABLE "contas_lancamentos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"descricao" text NOT NULL,
	"categoria" text NOT NULL,
	"tipo" text NOT NULL,
	"valor_centavos" integer DEFAULT 0 NOT NULL,
	"vencimento" text DEFAULT '' NOT NULL,
	"lembrete" text DEFAULT '' NOT NULL,
	"atrasado" boolean DEFAULT false NOT NULL,
	"loja" text NOT NULL,
	"pago" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contas_lancamentos" ADD CONSTRAINT "contas_lancamentos_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "lancamentos_conta_idx" ON "contas_lancamentos" USING btree ("conta_id");