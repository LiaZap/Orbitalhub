import { redirect } from "next/navigation";

/** A raiz cai no Painel — a rota inicial do portal. */
export default function Home() {
  redirect("/painel");
}
