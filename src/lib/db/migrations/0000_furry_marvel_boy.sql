CREATE TABLE "contas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"nome" text NOT NULL,
	"monograma" text NOT NULL,
	"segmento" text NOT NULL,
	"nicho" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "contas_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "contas_conversas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"canal" text NOT NULL,
	"contato_nome" text NOT NULL,
	"contato_identificador" text NOT NULL,
	"etiqueta" text,
	"status" text DEFAULT 'aberta' NOT NULL,
	"atribuida_a" uuid,
	"nao_lidas" text DEFAULT '0' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contas_conversas_mensagens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"conversa_id" uuid NOT NULL,
	"autor" text NOT NULL,
	"texto" text NOT NULL,
	"provedor_msg_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "mensagens_provedor_uq" UNIQUE("conta_id","provedor_msg_id")
);
--> statement-breakpoint
ALTER TABLE "contas_conversas" ADD CONSTRAINT "contas_conversas_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_conversas_mensagens" ADD CONSTRAINT "contas_conversas_mensagens_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_conversas_mensagens" ADD CONSTRAINT "contas_conversas_mensagens_conversa_id_contas_conversas_id_fk" FOREIGN KEY ("conversa_id") REFERENCES "public"."contas_conversas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contas_slug_idx" ON "contas" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "contas_conversas_conta_idx" ON "contas_conversas" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "contas_conversas_conta_status_idx" ON "contas_conversas" USING btree ("conta_id","status");--> statement-breakpoint
CREATE INDEX "mensagens_conversa_idx" ON "contas_conversas_mensagens" USING btree ("conversa_id");--> statement-breakpoint
CREATE INDEX "mensagens_conta_idx" ON "contas_conversas_mensagens" USING btree ("conta_id");