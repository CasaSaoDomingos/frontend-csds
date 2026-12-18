"use client";

import { useConsulta } from "@/hooks/useConsulta";
import { listarAlunos } from "@/services/alunos";
import type { OpcaoSelect } from "@/components/ui/Select";

const buscarAtivos = () => listarAlunos({ ativo: "true", limit: 100 });

/** Alunos ativos no formato do Select (até 100, o máximo que a API devolve por página). */
export function useAlunosAtivos(): OpcaoSelect[] {
  const { dados } = useConsulta(buscarAtivos);
  return (dados?.data ?? []).map((aluno) => ({ valor: aluno.id, rotulo: aluno.nome }));
}
