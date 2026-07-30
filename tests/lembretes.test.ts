import { describe, expect, it } from "vitest";

import {
  calcularLembrarEm,
  janelaDeDisparo,
  planejarLembrete,
  wallClockParaMs,
} from "@/lib/queues/calculo-lembrete";

describe("calcularLembrarEm (inicia_em - offset, wall-clock)", () => {
  it("1h antes", () => {
    expect(calcularLembrarEm("2026-07-16 09:00:00", 60)).toBe("2026-07-16 08:00:00");
  });
  it("15 min antes", () => {
    expect(calcularLembrarEm("2026-07-16 09:00:00", 15)).toBe("2026-07-16 08:45:00");
  });
  it("1 dia antes", () => {
    expect(calcularLembrarEm("2026-07-16 09:00:00", 1440)).toBe("2026-07-15 09:00:00");
  });
  it("atravessa a meia-noite", () => {
    expect(calcularLembrarEm("2026-07-16 00:10:00", 15)).toBe("2026-07-15 23:55:00");
  });
});

describe("janelaDeDisparo", () => {
  it("evento já passou → não enfileira", () => {
    expect(janelaDeDisparo(2000, 1000, 3000)).toEqual({ enfileirar: false, delayMs: 0 });
  });
  it("janela passou mas evento é futuro → dispara já (delay 0)", () => {
    expect(janelaDeDisparo(5000, 1000, 3000)).toEqual({ enfileirar: true, delayMs: 0 });
  });
  it("tudo no futuro → delay = lembrar - agora", () => {
    expect(janelaDeDisparo(10000, 8000, 3000)).toEqual({ enfileirar: true, delayMs: 5000 });
  });
});

describe("planejarLembrete (decisão única)", () => {
  const iniciaEm = "2026-07-16 09:00:00";
  const antes = wallClockParaMs(iniciaEm) - 2 * 3600_000; // 2h antes do evento
  const depois = wallClockParaMs(iniciaEm) + 3600_000; // 1h depois do evento

  it("sem offset → nenhum, não enfileira", () => {
    const p = planejarLembrete({ iniciaEm, offsetMin: null, whatsapp: true, sistema: false, temConversa: true, agoraMs: antes });
    expect(p.enfileirar).toBe(false);
    expect(p.colunas.lembrete_status).toBe("nenhum");
  });

  it("whatsapp desligado → nenhum, não enfileira", () => {
    const p = planejarLembrete({ iniciaEm, offsetMin: 60, whatsapp: false, sistema: true, temConversa: true, agoraMs: antes });
    expect(p.enfileirar).toBe(false);
    expect(p.colunas.lembrete_status).toBe("nenhum");
  });

  it("whatsapp sem conversa → sem_destino, não enfileira, mas grava lembrar_em", () => {
    const p = planejarLembrete({ iniciaEm, offsetMin: 60, whatsapp: true, sistema: false, temConversa: false, agoraMs: antes });
    expect(p.enfileirar).toBe(false);
    expect(p.colunas.lembrete_status).toBe("sem_destino");
    expect(p.colunas.lembrar_em).toBe("2026-07-16 08:00:00");
  });

  it("evento já passou → nenhum, não enfileira", () => {
    const p = planejarLembrete({ iniciaEm, offsetMin: 60, whatsapp: true, sistema: false, temConversa: true, agoraMs: depois });
    expect(p.enfileirar).toBe(false);
    expect(p.colunas.lembrete_status).toBe("nenhum");
  });

  it("futuro + conversa + whatsapp → pendente, enfileira com delay > 0", () => {
    const p = planejarLembrete({ iniciaEm, offsetMin: 15, whatsapp: true, sistema: false, temConversa: true, agoraMs: antes });
    expect(p.enfileirar).toBe(true);
    expect(p.colunas.lembrete_status).toBe("pendente");
    expect(p.delayMs).toBeGreaterThan(0);
    expect(p.colunas.lembrar_em).toBe("2026-07-16 08:45:00");
  });
});
