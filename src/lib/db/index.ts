import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "./schema";

/**
 * Conexao unica com o PostgreSQL 16 (docker compose up -d, porta 5434).
 * Drizzle ORM — NUNCA Prisma. PostgreSQL em TODOS os ambientes — nunca SQLite.
 *
 * Os schemas vivem em src/lib/db/schema/ e sao registrados via barrel `./schema`.
 */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema });
export { schema };
