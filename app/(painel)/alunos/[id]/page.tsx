import { Suspense } from "react";
import { Carregando } from "@/components/ui/Carregando";
import FichaAlunoClient from "./FichaAlunoClient";

export default function PaginaDetalheAluno() {
  return (
    <Suspense fallback={<Carregando />}>
      <FichaAlunoClient />
    </Suspense>
  );
}
