/**
 * Provisiona um ADMIN da AGÊNCIA (Equipe Orbital → Central Orbital).
 * Cria (idempotente) a conta da agência e um usuário com papel "Equipe Orbital"
 * + a credencial (senha do Better Auth). O getSessao mapeia esse rótulo para o
 * papel "orbital", que roda a Central Orbital (sidebar própria).
 *
 * Uso:
 *   DATABASE_URL="postgresql://..." node scripts/provisionar-admin.mjs \
 *     --nome="Paulo Ângelo" --email="paulo@orbital.com.br" --senha="senhaForte123"
 *
 *   Opcionais: --slug-agencia=orbital --nome-agencia="Orbital HQ"
 *
 * Idempotência: falha se o e-mail já existir; reaproveita a conta da agência
 * se o slug já existir (não duplica a agência).
 */
import { randomUUID } from "node:crypto";
import pg from "pg";
import { hashPassword } from "better-auth/crypto";

const SISTEMA = "00000000-0000-0000-0000-000000000000";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, ...v] = a.replace(/^--/, "").split("=");
    return [k, v.join("=")];
  }),
);

const req = ["nome", "email", "senha"];
const faltando = req.filter((k) => !args[k]?.trim());
if (faltando.length) {
  console.error(`Faltam argumentos: ${faltando.map((k) => "--" + k).join(", ")}`);
  process.exit(1);
}
if (String(args.senha).length < 8) {
  console.error("A senha precisa ter ao menos 8 caracteres.");
  process.exit(1);
}

const email = String(args.email).trim().toLowerCase();
const nome = String(args.nome).trim();
const slugAgencia = String(args["slug-agencia"] || "orbital").trim().toLowerCase();
const nomeAgencia = String(args["nome-agencia"] || "Orbital HQ").trim();
const iniciais =
  nome
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] ?? "")
    .join("")
    .toUpperCase() || "?";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  const dupEmail = await pool.query("SELECT 1 FROM contas_usuarios WHERE lower(email)=$1", [email]);
  if (dupEmail.rowCount) throw new Error(`E-mail "${email}" já está em uso.`);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Conta da agência (idempotente por slug).
    let contaId;
    const existente = await client.query(
      "SELECT id FROM contas WHERE slug=$1 AND is_deleted=false",
      [slugAgencia],
    );
    if (existente.rowCount) {
      contaId = existente.rows[0].id;
    } else {
      const { rows } = await client.query(
        `INSERT INTO contas (slug, nome, monograma, segmento, nicho, modified_by)
         VALUES ($1,$2,'OH','Gestão da agência','servicos',$3) RETURNING id`,
        [slugAgencia, nomeAgencia, SISTEMA],
      );
      contaId = rows[0].id;
    }

    const { rows: uRows } = await client.query(
      `INSERT INTO contas_usuarios
         (conta_id, chave, nome, iniciais, cor, email, papel, status, ultimo_acesso, email_verified, modified_by)
       VALUES ($1,$2,$3,$4,'var(--primario)',$5,'Equipe Orbital','Ativo','—',true,$6) RETURNING id`,
      [contaId, randomUUID(), nome, iniciais, email, SISTEMA],
    );
    const userId = uRows[0].id;

    const hash = await hashPassword(String(args.senha));
    await client.query(
      `INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at)
       VALUES ($1,$2,'credential',$3,$4,now(),now())`,
      [randomUUID(), userId, userId, hash],
    );

    await client.query("COMMIT");
    console.log(`\n✅ Admin (Equipe Orbital) criado: ${nome} · ${email}`);
    console.log(`   Agência: ${nomeAgencia} (slug: ${slugAgencia}, id: ${contaId})`);
    console.log(`   Login: ${email} / (a senha informada) → Central Orbital`);
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
  await pool.end();
}

main().catch((e) => {
  console.error("Falhou:", e.message);
  process.exit(1);
});
