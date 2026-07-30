CREATE TABLE "contas_empresas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"apelido" text NOT NULL,
	"tipo" text DEFAULT '' NOT NULL,
	"razao" text DEFAULT '' NOT NULL,
	"cnpj" text DEFAULT '' NOT NULL,
	"ie" text DEFAULT '' NOT NULL,
	"regime" text NOT NULL,
	"cor" text DEFAULT 'var(--primario)' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contas_empresas_bancos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"empresa_id" uuid NOT NULL,
	"banco" text NOT NULL,
	"detalhe" text DEFAULT '' NOT NULL,
	"saldo_centavos" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contas_empresas" ADD CONSTRAINT "contas_empresas_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_empresas_bancos" ADD CONSTRAINT "contas_empresas_bancos_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_empresas_bancos" ADD CONSTRAINT "contas_empresas_bancos_empresa_id_contas_empresas_id_fk" FOREIGN KEY ("empresa_id") REFERENCES "public"."contas_empresas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "empresas_conta_idx" ON "contas_empresas" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "empresas_bancos_empresa_idx" ON "contas_empresas_bancos" USING btree ("empresa_id");--> statement-breakpoint
CREATE INDEX "empresas_bancos_conta_idx" ON "contas_empresas_bancos" USING btree ("conta_id");