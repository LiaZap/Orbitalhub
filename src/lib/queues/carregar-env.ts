/**
 * Carrega `.env.local` para o worker (processo fora do Next, que NÃO auto-carrega
 * envs). DEVE ser o PRIMEIRO import do worker — roda antes de `../db` ler
 * `process.env.DATABASE_URL` na criação do Pool.
 */
import { config } from "dotenv";

config({ path: ".env.local" });
