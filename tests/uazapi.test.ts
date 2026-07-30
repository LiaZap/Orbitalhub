import { describe, expect, it } from "vitest";

import { extrairMensagemRecebida, webhookUazapiSchema } from "@/lib/integracoes/uazapi";

function payload(over: Record<string, unknown>) {
  return webhookUazapiSchema.parse({
    event: "messages",
    data: {
      key: { remoteJid: "5511998765432@s.whatsapp.net", fromMe: false, id: "MSG1" },
      pushName: "Maria Silva",
      message: { conversation: "Oi, tem no tamanho M?" },
      ...over,
    },
  });
}

describe("extrairMensagemRecebida (webhook Uazapi)", () => {
  it("extrai texto, telefone e nome de uma mensagem válida", () => {
    const m = extrairMensagemRecebida(payload({}));
    expect(m).toEqual({
      telefone: "5511998765432",
      nome: "Maria Silva",
      texto: "Oi, tem no tamanho M?",
      provedorMsgId: "MSG1",
    });
  });

  it("IGNORA mensagem enviada pela loja (fromMe)", () => {
    const m = extrairMensagemRecebida(
      payload({ key: { remoteJid: "5511998765432@s.whatsapp.net", fromMe: true, id: "X" } }),
    );
    expect(m).toBeNull();
  });

  it("IGNORA grupos (@g.us)", () => {
    const m = extrairMensagemRecebida(
      payload({ key: { remoteJid: "120363000@g.us", fromMe: false, id: "X" } }),
    );
    expect(m).toBeNull();
  });

  it("IGNORA mensagem sem texto", () => {
    const m = extrairMensagemRecebida(payload({ message: {} }));
    expect(m).toBeNull();
  });

  it("lê texto de extendedTextMessage (reply)", () => {
    const m = extrairMensagemRecebida(
      payload({ message: { extendedTextMessage: { text: "Consigo retirar na loja?" } } }),
    );
    expect(m?.texto).toBe("Consigo retirar na loja?");
  });

  it("cai no telefone quando não há pushName", () => {
    const m = extrairMensagemRecebida(payload({ pushName: undefined }));
    expect(m?.nome).toBe("5511998765432");
  });
});
