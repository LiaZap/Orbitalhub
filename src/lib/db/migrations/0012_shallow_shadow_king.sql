CREATE TABLE "contas_notas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"numero" text NOT NULL,
	"pedido" text DEFAULT '' NOT NULL,
	"cliente" text NOT NULL,
	"canal" text NOT NULL,
	"valor_centavos" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'Aguardando' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "notas_numero_uq" UNIQUE("conta_id","numero")
);
--> statement-breakpoint
ALTER TABLE "contas_notas" ADD CONSTRAINT "contas_notas_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "notas_conta_idx" ON "contas_notas" USING btree ("conta_id");