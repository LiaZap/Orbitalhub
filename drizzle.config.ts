import "dotenv/config";
import { defineConfig } from "drizzle-kit";

/**
 * PostgreSQL 16 via Docker (docker compose up -d) — porta 5434.
 * A URL vem SEMPRE do ambiente (.env.local). Ver .env.example.
 */
export default defineConfig({
  schema: "./src/lib/db/schema",
  out: "./src/lib/db/migrations",
  dialect: "postgresql",
  strict: true,
  verbose: true,
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
