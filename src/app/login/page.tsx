import type { Metadata } from "next";

import { marcaDoTenant } from "@/lib/mocks/contas";
import { TelaLogin } from "./_components/tela-login";

/**
 * Login (SERVER). Fica FORA do grupo (portal): usa o layout raiz, sem
 * sidebar/topbar. Acesso publico — nao ha RBAC aqui.
 *
 * White-label: a MARCA (logo, nome, tagline) vem do TENANT. Aqui o tenant e
 * resolvido pelo slug `?conta=`; em producao vem do DOMINIO do cliente
 * (ex.: hub.merlosstore.com -> Merlos). Cada cliente ve o proprio login.
 */
export const metadata: Metadata = {
  title: "Entrar",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ conta?: string }>;
}) {
  const { conta } = await searchParams;
  const marca = marcaDoTenant(conta);

  return <TelaLogin marca={marca} />;
}
