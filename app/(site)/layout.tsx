import type { ReactNode } from "react";
import { Cabecalho } from "./_components/Cabecalho";
import { Rodape } from "./_components/Rodape";

/** Layout das páginas públicas; não envolve o login nem o painel. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div data-rolagem-suave className="flex min-h-screen flex-col bg-superficie text-texto">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-superficie focus:p-3">
        Ir para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo" className="flex-1">
        {children}
      </main>
      <Rodape />
    </div>
  );
}
