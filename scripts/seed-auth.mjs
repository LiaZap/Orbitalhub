/**
 * Seed de AUTH (dev): senha padrão nos usuários demo com e-mail real (cria a
 * conta "credential" do Better Auth). Hash pelo utilitário standalone do próprio
 * Better Auth (mesmo hasher do login). Login demo: <email> / orbital123
 * Rodar: DATABASE_URL="..." node scripts/seed-auth.mjs
 */
import { randomUUID } from "node:crypto";
import pg from "pg";
import { hashPassword } from "better-auth/crypto";

const SENHA = "orbital123";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const hash = await hashPassword(SENHA);

const { rows: usuarios } = await pool.query(
  "SELECT id, email, papel FROM contas_usuarios WHERE is_deleted=false AND email LIKE '%@%'"
);
console.log(`Usuários com e-mail real: ${usuarios.length}`);

for (const u of usuarios) {
  const { rows: ex } = await pool.query(
    "SELECT id FROM account WHERE user_id=$1 AND provider_id='credential' LIMIT 1",
    [u.id]
  );
  if (ex[0]) {
    await pool.query("UPDATE account SET password=$1, updated_at=now() WHERE id=$2", [hash, ex[0].id]);
  } else {
    await pool.query(
      "INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at) VALUES ($1,$2,'credential',$3,$4,now(),now())",
      [randomUUID(), u.id, u.id, hash]
    );
  }
  await pool.query("UPDATE contas_usuarios SET email_verified=true WHERE id=$1", [u.id]);
  console.log(`  senha setada: ${u.email} (${u.papel})`);
}
console.log(`\nLogin demo: <email> / ${SENHA}`);
await pool.end();
