import { Suspense } from "react";
import { Carregando } from "@/components/ui/Carregando";
import EvolucaoAlunoClient from "./EvolucaoAlunoClient";

export default function PaginaEvolucaoAluno() {
  return (
    <Suspense fallback={<Carregando />}>
      <EvolucaoAlunoClient />
    </Suspense>
  );
}
