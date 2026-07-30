/**
 * Formatação do inbox — puro e client-safe (sem DB, sem server-only).
 * Compartilhado pela query do servidor e pelo merge de realtime no cliente,
 * para uma conversa nova cair na tela com o MESMO visual dos dois lados.
 */

/** Cor do avatar derivada do identificador — estável, só tokens (sem hex). */
const CORES = ["var(--primario)", "var(--ciano)", "var(--sucesso)", "var(--atencao)", "var(--erro)"];

export function corDoContato(chave: string): string {
  let h = 0;
  for (const c of chave) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return CORES[h % CORES.length]!;
}

export function iniciaisDoNome(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  return ((partes[0]?.[0] ?? "") + (partes[1]?.[0] ?? "")).toUpperCase() || "?";
}

/** "há N dias / ontem / HH:MM" a partir de um Date (ou ISO string). */
export function rotuloHora(quando: Date | string): string {
  const d = typeof quando === "string" ? new Date(quando) : quando;
  const dias = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (dias <= 0) return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  if (dias === 1) return "ontem";
  return `${dias} dias`;
}
