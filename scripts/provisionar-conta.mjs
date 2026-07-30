/**
 * Provisiona um CLIENTE novo (tenant completo): cria a conta + o 1º Dono +
 * a senha (credential do Better Auth). É como a agência põe um cliente no ar.
 *
 * Uso:
 *   DATABASE_URL="postgresql://..." node scripts/provisionar-conta.mjs \
 *     --slug=vitalle --nome="Clínica Vitalle" --segmento="Clínica · Saúde" --nicho=saude \
 *     --dono-nome="Ana Prado" --dono-email="ana@vitalle.com.br" --senha="senhaForte123"
 *
 * Idempotência: falha se o slug OU o e-mail já existirem (não duplica).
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

const req = ["slug", "nome", "dono-nome", "dono-email", "senha"];
const faltando = req.filter((k) => !args[k]?.trim());
if (faltando.length) {
  console.error(`Faltam argumentos: ${faltando.map((k) => "--" + k).join(", ")}`);
  process.exit(1);
}
if (String(args.senha).length < 8) {
  console.error("A senha precisa ter ao menos 8 caracteres.");
  process.exit(1);
}

const slug = String(args.slug).trim().toLowerCase();
const email = String(args["dono-email"]).trim().toLowerCase();
const nome = String(args.nome).trim();
const monograma =
  (args.monograma?.trim() ||
    nome
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0] ?? "")
      .join("")
      .toUpperCase()) || "??";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function main() {
  // pré-checagens de unicidade
  const dupSlug = await pool.query("SELECT 1 FROM contas WHERE slug=$1", [slug]);
  if (dupSlug.rowCount) throw new Error(`Slug "${slug}" já existe.`);
  const dupEmail = await pool.query("SELECT 1 FROM contas_usuarios WHERE lower(email)=$1", [email]);
  if (dupEmail.rowCount) throw new Error(`E-mail "${email}" já está em uso.`);

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rows: contaRows } = await client.query(
      `INSERT INTO contas (slug, nome, monograma, segmento, nicho, modified_by)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
      [slug, nome, monograma, args.segmento?.trim() || "—", (args.nicho || "varejo").trim(), SISTEMA],
    );
    const contaId = contaRows[0].id;

    const iniciais =
      String(args["dono-nome"])
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0] ?? "")
        .join("")
        .toUpperCase() || "?";

    const { rows: donoRows } = await client.query(
      `INSERT INTO contas_usuarios
         (conta_id, chave, nome, iniciais, cor, email, papel, status, ultimo_acesso, email_verified, modified_by)
       VALUES ($1,'u1',$2,$3,'var(--primario)',$4,'Dono','Ativo','—',true,$5) RETURNING id`,
      [contaId, String(args["dono-nome"]).trim(), iniciais, email, SISTEMA],
    );
    const donoId = donoRows[0].id;

    const hash = await hashPassword(String(args.senha));
    await client.query(
      `INSERT INTO account (id, account_id, provider_id, user_id, password, created_at, updated_at)
       VALUES ($1,$2,'credential',$3,$4,now(),now())`,
      [randomUUID(), donoId, donoId, hash],
    );

    await client.query("COMMIT");
    console.log(`\n✅ Conta provisionada: ${nome} (slug: ${slug}, id: ${contaId})`);
    console.log(`   Dono: ${args["dono-nome"]} · ${email}`);
    console.log(`   Login: ${email} / (a senha informada)`);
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
