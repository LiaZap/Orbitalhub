CREATE TABLE "contas_cobrancas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"numero" text NOT NULL,
	"cliente" text NOT NULL,
	"telefone" text,
	"descricao" text DEFAULT '' NOT NULL,
	"tipo" text DEFAULT 'Único' NOT NULL,
	"forma" text DEFAULT 'PIX' NOT NULL,
	"valor_centavos" integer DEFAULT 0 NOT NULL,
	"vencimento" date NOT NULL,
	"status" text DEFAULT 'Enviado' NOT NULL,
	"lembrete_whatsapp" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "cobrancas_numero_uq" UNIQUE("conta_id","numero")
);
--> statement-breakpoint
ALTER TABLE "contas_cobrancas" ADD CONSTRAINT "contas_cobrancas_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cobrancas_conta_idx" ON "contas_cobrancas" USING btree ("conta_id");