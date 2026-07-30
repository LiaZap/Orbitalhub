import { afterEach, describe, expect, it, vi } from "vitest";

import {
  enviarMeta,
  extrairMensagensMeta,
  resolverNomeMeta,
  webhookMetaSchema,
} from "@/lib/integracoes/meta";

afterEach(() => vi.restoreAllMocks());

const config = { pageToken: "TOKEN", versao: "v21.0" };

describe("extrairMensagensMeta (webhook Meta)", () => {
  it("marca o canal pelo object (instagram) e ignora echo/sem-texto", () => {
    const msgs = extrairMensagensMeta(
      webhookMetaSchema.parse({
        object: "instagram",
        entry: [
          {
            messaging: [
              { sender: { id: "IG1" }, message: { mid: "m1", text: "Oi" } },
              { sender: { id: "IG2" }, message: { mid: "m2", text: "eco", is_echo: true } },
              { sender: { id: "IG3" }, message: { mid: "m3" } },
            ],
          },
        ],
      }),
    );
    expect(msgs).toEqual([{ canal: "instagram", remetenteId: "IG1", texto: "Oi", provedorMsgId: "m1" }]);
  });

  it("object=page vira canal facebook", () => {
    const msgs = extrairMensagensMeta(
      webhookMetaSchema.parse({
        object: "page",
        entry: [{ messaging: [{ sender: { id: "FB1" }, message: { text: "Olá" } }] }],
      }),
    );
    expect(msgs[0]?.canal).toBe("facebook");
  });
});

describe("enviarMeta (Send API)", () => {
  it("sem token: NÃO despacha, mas dá motivo por canal (persistência não depende do envio)", async () => {
    const ig = await enviarMeta(null, "instagram", "IG1", "oi");
    const fb = await enviarMeta(null, "facebook", "FB1", "oi");
    expect(ig).toEqual({ enviado: false, provedorMsgId: null, motivo: "Instagram não conectado." });
    expect(fb.motivo).toBe("Facebook não conectado.");
  });

  it("Instagram exige messaging_product; Facebook não", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ message_id: "mid_9" }), { status: 200 }));

    const r = await enviarMeta(config, "instagram", "IG1", "olá");
    expect(r).toEqual({ enviado: true, provedorMsgId: "mid_9" });

    const corpoIg = JSON.parse((fetchMock.mock.calls[0]![1] as RequestInit).body as string);
    expect(corpoIg.messaging_product).toBe("instagram");
    expect(corpoIg.recipient.id).toBe("IG1");
    expect(corpoIg.message.text).toBe("olá");

    await enviarMeta(config, "facebook", "FB1", "olá");
    const corpoFb = JSON.parse((fetchMock.mock.calls[1]![1] as RequestInit).body as string);
    expect(corpoFb.messaging_product).toBeUndefined();
  });

  it("resposta não-ok: NÃO despacha e reporta o status", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("nope", { status: 400 }));
    const r = await enviarMeta(config, "facebook", "FB1", "oi");
    expect(r.enviado).toBe(false);
    expect(r.motivo).toContain("400");
  });
});

describe("resolverNomeMeta (Graph API)", () => {
  it("sem token: cai no rótulo de fallback (últimos 4 dígitos)", async () => {
    expect(await resolverNomeMeta(null, "instagram", "ig_18420")).toBe("Contato Instagram ·8420");
  });

  it("busca o nome real; Instagram pede name,username", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ name: "Maria Silva" }), { status: 200 }));
    const nome = await resolverNomeMeta(config, "instagram", "ig_18420");
    expect(nome).toBe("Maria Silva");
    expect(String(fetchMock.mock.calls[0]![0])).toContain("fields=name,username");
  });

  it("Facebook pede só name", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ name: "João" }), { status: 200 }));
    await resolverNomeMeta(config, "facebook", "fb_99771");
    const url = String(fetchMock.mock.calls[0]![0]);
    expect(url).toContain("fields=name");
    expect(url).not.toContain("username");
  });

  it("sem name, usa username", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ username: "maria_ig" }), { status: 200 }),
    );
    expect(await resolverNomeMeta(config, "instagram", "ig_18420")).toBe("maria_ig");
  });

  it("erro na Graph API: fallback (não lança)", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("nope", { status: 400 }));
    expect(await resolverNomeMeta(config, "facebook", "fb_99771")).toBe("Contato Facebook ·9771");
  });
});
