CREATE TABLE "contas_tema" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"acento_agencia" text DEFAULT 'azul' NOT NULL,
	"sidebar_agencia" text DEFAULT 'superficie' NOT NULL,
	"acento_dono" text,
	"sidebar_dono" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "contas_tema_conta_uq" UNIQUE("conta_id")
);
--> statement-breakpoint
ALTER TABLE "contas_tema" ADD CONSTRAINT "contas_tema_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;