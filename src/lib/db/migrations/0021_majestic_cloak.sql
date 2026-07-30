CREATE TABLE "central_config" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"chave" text NOT NULL,
	"manutencao" boolean DEFAULT false NOT NULL,
	"novas_contas" boolean DEFAULT true NOT NULL,
	"beta" boolean DEFAULT false NOT NULL,
	"dominio_base" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "central_config_chave_uq" UNIQUE("chave")
);
