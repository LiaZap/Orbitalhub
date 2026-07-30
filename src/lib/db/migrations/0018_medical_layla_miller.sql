CREATE TABLE "central_contas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chave" text NOT NULL,
	"nome" text NOT NULL,
	"iniciais" text DEFAULT '?' NOT NULL,
	"cor" text DEFAULT 'var(--primario)' NOT NULL,
	"segmento" text DEFAULT 'varejo' NOT NULL,
	"plano" text NOT NULL,
	"mrr" integer DEFAULT 0 NOT NULL,
	"usuarios" integer DEFAULT 1 NOT NULL,
	"desde" text DEFAULT '' NOT NULL,
	"saude" text DEFAULT 'ok' NOT NULL,
	"saude_msg" text,
	"pagamento" text DEFAULT 'Em dia' NOT NULL,
	"proxima_cobranca" text DEFAULT '' NOT NULL,
	"fatura" text DEFAULT 'Aberta' NOT NULL,
	"fatura_venc" text DEFAULT '' NOT NULL,
	"suspensa" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "central_contas_chave_uq" UNIQUE("chave")
);
--> statement-breakpoint
CREATE INDEX "central_contas_idx" ON "central_contas" USING btree ("chave");