"use client";

import {
  CalendarBlank,
  ChartBar,
  ChatCircle,
  CurrencyDollar,
  Funnel,
  Receipt,
  SquaresFour,
  Storefront,
  UsersThree,
  type Icon,
} from "@phosphor-icons/react";

import { Card, LabelCaps } from "@/components/ui/card";

const AMOSTRA: readonly Icon[] = [
  SquaresFour, ChatCircle, Funnel, Receipt, ChartBar, Storefront, CurrencyDollar, UsersThree, CalendarBlank,
];

/**
 * Comparação dos 3 pesos do Phosphor sobre os ícones reais da navegação, para
 * decidir a identidade do sistema:
 *   Light (regular) = linha, igual ao lucide atual (cara "IA genérica")
 *   Bold (fill)     = preenchido, mais peso
 *   Bulk (duotone)  = dois tons — o peso adotado hoje no shell
 */
const PESOS = [
  { peso: "regular" as const, nome: "Light (linha)", nota: "= o lucide atual" },
  { peso: "fill" as const, nome: "Bold (preenchido)", nota: "mais peso" },
  { peso: "duotone" as const, nome: "Bulk (duotone)", nota: "adotado no shell" },
];

export function ComparacaoIcones() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {PESOS.map(({ peso, nome, nota }) => (
        <Card key={peso} className="flex flex-col gap-3 p-5">
          <div>
            <LabelCaps>{nome}</LabelCaps>
            <p className="mt-0.5 text-[11.5px] text-txt-faint">{nota}</p>
          </div>
          <div className="grid grid-cols-5 gap-y-3 text-txt-primary">
            {AMOSTRA.map((Ico, i) => (
              <Ico key={i} className="size-6" weight={peso} />
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
