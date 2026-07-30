CREATE TABLE "contas_pedidos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"numero" text NOT NULL,
	"canal" text NOT NULL,
	"cliente" text NOT NULL,
	"valor_centavos" integer DEFAULT 0 NOT NULL,
	"status" text NOT NULL,
	"data_rotulo" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "pedidos_numero_uq" UNIQUE("conta_id","numero")
);
--> statement-breakpoint
CREATE TABLE "contas_produtos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"conta_id" uuid NOT NULL,
	"sku" text NOT NULL,
	"nome" text NOT NULL,
	"canais" integer DEFAULT 1 NOT NULL,
	"estoque" integer DEFAULT 0 NOT NULL,
	"estoque_baixo" boolean DEFAULT false NOT NULL,
	"preco_centavos" integer DEFAULT 0 NOT NULL,
	"sync" text DEFAULT 'Sincronizado com Bling' NOT NULL,
	"tinta" text DEFAULT 'primario' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	"is_deleted" boolean DEFAULT false NOT NULL,
	"modified_by" uuid NOT NULL,
	CONSTRAINT "produtos_sku_uq" UNIQUE("conta_id","sku")
);
--> statement-breakpoint
ALTER TABLE "contas_pedidos" ADD CONSTRAINT "contas_pedidos_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contas_produtos" ADD CONSTRAINT "contas_produtos_conta_id_contas_id_fk" FOREIGN KEY ("conta_id") REFERENCES "public"."contas"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "pedidos_conta_idx" ON "contas_pedidos" USING btree ("conta_id");--> statement-breakpoint
CREATE INDEX "produtos_conta_idx" ON "contas_produtos" USING btree ("conta_id");