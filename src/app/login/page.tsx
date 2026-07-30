import type { Metadata } from "next";

import { MARCA_ORBITAL } from "@/lib/mocks/contas";
import { TelaLogin } from "./_components/tela-login";

/**
 * Login (SERVER). Fica FORA do grupo (portal): usa o layout raiz, sem
 * sidebar/topbar. Acesso publico — nao ha RBAC aqui.
 *
 * Institucional: a marca e UNICA (Orbital Hub, a plataforma). Todos os clientes
 * entram pelo mesmo portal; a identidade do CLIENTE (logo, nome) aparece so
 * DEPOIS do login, no shell do portal (sidebar/topbar).
 */
export const metadata: Metadata = {
  title: "Entrar · Orbital Hub",
};

export default function LoginPage() {
  return <TelaLogin marca={MARCA_ORBITAL} />;
}
