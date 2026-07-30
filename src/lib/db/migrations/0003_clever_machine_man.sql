CREATE TABLE "contas_funil" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"etapa" integer DEFAULT 0 NOT NULL,
	"valor" integer DEFAULT 0 NOT NULL,
	"origem" text NOT NULL,
	"responsavel" text NOT NULL,
	"dias_na_etapa" integer DEFAULT 0 NOT NULL,
	"detalhe" text,
	"indice_detalhe" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contas_funil" ADD CONSTRAINT "contas_funil_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "funil_conta_idx" ON "contas_funil" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "funil_conta_etapa_idx" ON "contas_funil" USING btree ("conta_id","etapa");