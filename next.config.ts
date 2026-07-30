import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Existe um lockfile numa pasta acima; sem isto o Next infere a raiz errada.
  outputFileTracingRoot: import.meta.dirname,
  // BullMQ/ioredis são libs Node server-side (a fila de lembretes) — carregar em
  // runtime, não empacotar (evita resolver imports opcionais como valkey-glide).
  serverExternalPackages: ["bullmq", "ioredis"],
};

export default nextConfig;
