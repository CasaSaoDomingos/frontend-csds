import { Suspense, type ReactNode } from "react";
import PainelCliente from "@/components/layout/LayoutPainelCliente";

// Rotas autenticadas dependem da sessão carregada no navegador.
// Opt-out da validação instantânea enquanto o painel é renderizado no cliente.
export const instant = false;

export default function PainelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="p-4">Carregando painel...</p>}>
      <PainelCliente>{children}</PainelCliente>
    </Suspense>
  );
}
