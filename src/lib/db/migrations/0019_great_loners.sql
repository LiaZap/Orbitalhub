CREATE TABLE "central_demandas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chave" text NOT NULL,
	"conta" text NOT NULL,
	"iniciais" text DEFAULT '?' NOT NULL,
	"cor" text DEFAULT 'var(--primario)' NOT NULL,
	"titulo" text NOT NULL,
	"tipo" text NOT NULL,
	"status" text DEFAULT 'Aberta' NOT NULL,
	"quando" text DEFAULT '' NOT NULL,
	"responsavel" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "central_demandas_chave_uq" UNIQUE("chave")
);
--> statement-breakpoint
CREATE TABLE "central_planos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chave" text NOT NULL,
	"nome" text NOT NULL,
	"preco" integer DEFAULT 0 NOT NULL,
	"modulos" text DEFAULT '[]' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "central_planos_chave_uq" UNIQUE("chave")
);
--> statement-breakpoint
CREATE TABLE "central_prospects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chave" text NOT NULL,
	"nome" text NOT NULL,
	"etapa" integer DEFAULT 0 NOT NULL,
	"mrr_potencial" integer DEFAULT 0 NOT NULL,
	"origem" text DEFAULT '' NOT NULL,
	"responsavel" text DEFAULT '' NOT NULL,
	"quando" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "central_prospects_chave_uq" UNIQUE("chave")
);
--> statement-breakpoint
CREATE INDEX "central_demandas_idx" ON "central_demandas" USING btree ("status");