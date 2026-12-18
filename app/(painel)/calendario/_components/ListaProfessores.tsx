"use client";

import type { ProfessorResumo } from "@/types/calendario";
import { CaixaSelecao } from "@/components/ui/CaixaSelecao";

type ListaProfessoresProps = {
  professores: ProfessorResumo[];
  selecionados: string[];
  aoMudar: (ids: string[]) => void;
};

/** Caixas de seleção para escolher um ou mais professores. */
export function ListaProfessores({ professores, selecionados, aoMudar }: ListaProfessoresProps) {
  if (professores.length === 0) {
    return <p className="text-corpo-sm text-texto-secundario">Nenhum professor ativo cadastrado.</p>;
  }
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-corpo-sm font-bold text-texto">Professores</legend>
      {professores.map((prof) => (
        <CaixaSelecao
          key={prof.id}
          label={prof.nome}
          checked={selecionados.includes(prof.id)}
          onChange={(e) =>
            aoMudar(e.target.checked ? [...selecionados, prof.id] : selecionados.filter((id) => id !== prof.id))
          }
        />
      ))}
    </fieldset>
  );
}
