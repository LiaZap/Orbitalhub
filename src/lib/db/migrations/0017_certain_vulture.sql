CREATE TABLE "contas_auditoria" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"chave" text NOT NULL,
	"prefixo" text DEFAULT '' NOT NULL,
	"alvo" text DEFAULT '' NOT NULL,
	"sufixo" text DEFAULT '' NOT NULL,
	"quando" text DEFAULT 'agora' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "auditoria_chave_uq" UNIQUE("conta_id","chave")
);
--> statement-breakpoint
CREATE TABLE "contas_usuarios" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"chave" text NOT NULL,
	"nome" text NOT NULL,
	"iniciais" text DEFAULT '?' NOT NULL,
	"cor" text DEFAULT 'var(--ciano)' NOT NULL,
	"email" text DEFAULT '—' NOT NULL,
	"papel" text DEFAULT 'Vendedor' NOT NULL,
	"status" text DEFAULT 'Convite pendente' NOT NULL,
	"ultimo_acesso" text DEFAULT '—' NOT NULL,
	"permissoes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "usuarios_chave_uq" UNIQUE("conta_id","chave")
);
--> statement-breakpoint
ALTER TABLE "contas_auditoria" ADD CONSTRAINT "contas_auditoria_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_usuarios" ADD CONSTRAINT "contas_usuarios_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "auditoria_conta_idx" ON "contas_auditoria" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "usuarios_conta_idx" ON "contas_usuarios" USING btree ("conta_id");