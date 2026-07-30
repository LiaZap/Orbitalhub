"use client";

import { Plus } from "lucide-react";

import { Botao } from "@/components/ui/button";
import type { Empresa } from "@/lib/mocks/financeiro";
import { CartaoEmpresa } from "./cartao-empresa";

export interface AbaEmpresasProps {
  empresas: readonly Empresa[];
  onSalvarSaldo: (empresaId: string, indice: number, saldo: number) => void;
  onVincularConta: (empresaId: string, banco: string, saldo: number) => void;
  onNovaEmpresa: () => void;
}

/**
 * Empresas & Lojas — um cartao por CNPJ, com as contas bancarias de saldo manual.
 * O saldo em caixa dos KPIs e a soma do que for editado aqui.
 */
export function AbaEmpresas({
  empresas,
  onSalvarSaldo,
  onVincularConta,
  onNovaEmpresa,
}: AbaEmpresasProps) {
  return (
    <div>
      <div className="mb-3.5 flex justify-end">
        <Botao onClick={onNovaEmpresa}>
          <Plus strokeWidth={1.5} aria-hidden="true" />
          Adicionar loja / empresa
        </Botao>
      </div>

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(340px,1fr))]">
        {empresas.map((empresa, i) => (
          <CartaoEmpresa
            key={empresa.id}
            empresa={empresa}
            indice={i}
            onSalvarSaldo={onSalvarSaldo}
            onVincularConta={onVincularConta}
          />
        ))}
      </div>
    </div>
  );
}
