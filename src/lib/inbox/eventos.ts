/**
 * Evento de realtime do inbox (client-safe: sem imports de servidor).
 * Publicado quando uma mensagem entra (webhook) e consumido pela tela via SSE.
 */
export interface EventoInbox {
  tipo: "mensagem";
  /** Tenant — o SSE só entrega eventos da conta do assinante. */
  contaId: string;
  conversaId: string;
  canal: string;
  contatoNome: string;
  contatoIdentificador: string;
  etiqueta: string | null;
  autor: "recebida" | "enviada" | "nota";
  texto: string;
  /** ISO — o cliente formata o rótulo de hora. */
  criadoEm: string;
}
