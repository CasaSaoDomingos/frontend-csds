import { Suspense, type ReactNode } from "react";
import { TelaCarregamento } from "@/components/layout/TelaCarregamento";
import { PainelLayoutClient } from "./PainelLayoutClient";

export default function PainelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<TelaCarregamento />}>
      <PainelLayoutClient>{children}</PainelLayoutClient>
    </Suspense>
  );
}