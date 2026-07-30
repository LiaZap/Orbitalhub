CREATE TABLE "contas_arquivos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"chave" text NOT NULL,
	"nome" text NOT NULL,
	"extensao" text NOT NULL,
	"tamanho" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "arquivos_chave_uq" UNIQUE("conta_id","chave")
);
--> statement-breakpoint
CREATE TABLE "contas_projetos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"chave" text NOT NULL,
	"nome" text NOT NULL,
	"responsavel" text DEFAULT '' NOT NULL,
	"prazo" text DEFAULT '' NOT NULL,
	"progresso" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'Em andamento' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "projetos_chave_uq" UNIQUE("conta_id","chave")
);
--> statement-breakpoint
CREATE TABLE "contas_tarefas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"chave" text NOT NULL,
	"texto" text NOT NULL,
	"responsavel" text DEFAULT 'Agência' NOT NULL,
	"prazo" text DEFAULT '' NOT NULL,
	"prioridade" text DEFAULT 'media' NOT NULL,
	"concluida" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "tarefas_chave_uq" UNIQUE("conta_id","chave")
);
--> statement-breakpoint
CREATE TABLE "contas_tickets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"numero" integer NOT NULL,
	"titulo" text NOT NULL,
	"data" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'Em análise' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "tickets_numero_uq" UNIQUE("conta_id","numero")
);
--> statement-breakpoint
ALTER TABLE "contas_arquivos" ADD CONSTRAINT "contas_arquivos_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_projetos" ADD CONSTRAINT "contas_projetos_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_tarefas" ADD CONSTRAINT "contas_tarefas_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_tickets" ADD CONSTRAINT "contas_tickets_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "arquivos_conta_idx" ON "contas_arquivos" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "projetos_conta_idx" ON "contas_projetos" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "tarefas_conta_idx" ON "contas_tarefas" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "tickets_conta_idx" ON "contas_tickets" USING btree ("conta_id");