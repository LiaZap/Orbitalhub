import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";

import { SvgDefs } from "@/components/svg-defs";
import { SCRIPT_TEMA, TemaProvider } from "@/components/providers/tema-provider";
import { ToastProvider } from "@/components/ui/toast";

import "./globals.css";

/** Display/titulos (design-system.md secao 2). */
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--fonte-display",
  display: "swap",
});

/** Corpo/UI. */
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--fonte-corpo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Orbital Hub",
  description: "Tudo que importa, em uma só órbita.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // As variaveis de fonte ficam no <html> (nao no <body>): o @theme do Tailwind
    // resolve --font-sans/--font-display em :root, e :root E o <html>. No <body>
    // elas nao existiriam em :root e a Inter cairia para a fonte do sistema.
    <html
      lang="pt-BR"
      data-theme="escuro"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Aplica o tema salvo antes da primeira pintura (evita flash). */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body className="antialiased">
        <SvgDefs />
        <TemaProvider>
          <ToastProvider>{children}</ToastProvider>
        </TemaProvider>
      </body>
    </html>
  );
}
