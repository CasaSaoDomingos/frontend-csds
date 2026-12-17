import { Suspense, type ReactNode } from "react";
import { PainelLayoutClient } from "./PainelLayoutClient";

export default function PainelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="p-4">Carregando sessão...</p>}>
      <PainelLayoutClient>{children}</PainelLayoutClient>
    </Suspense>
  );
}