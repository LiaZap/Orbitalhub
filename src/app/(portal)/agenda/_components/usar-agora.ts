"use client";

import * as React from "react";

/**
 * Relogio do cliente para a contagem regressiva.
 *
 * Comeca `null` de proposito: servidor e cliente pintam o MESMO html no primeiro
 * render (sem hydration mismatch) e o horario so entra depois de montar. Atualiza
 * a cada 30s — o suficiente para uma contagem em minutos, sem custo de render.
 */
export function useAgora(): Date | null {
  const [agora, setAgora] = React.useState<Date | null>(null);

  React.useEffect(() => {
    setAgora(new Date());
    const id = window.setInterval(() => setAgora(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return agora;
}
