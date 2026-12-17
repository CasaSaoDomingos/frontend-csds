"use client";

import { useCallback } from "react";
import { useParams } from "next/navigation";
import { useConsulta } from "@/hooks/useConsulta";
import { buscarAluno } from "@/services/alunos";
import { ApenasPerfis } from "@/components/layout/ApenasPerfis";
import { Carregando } from "@/components/ui/Carregando";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { FormularioAluno } from "../../_components/FormularioAluno";

function EdicaoAluno() {
  const { id } = useParams<{ id: string }>();
  const carregar = useCallback(() => buscarAluno(id), [id]);
  const { dados: aluno, erro, carregando } = useConsulta(carregar);

  if (carregando) return <Carregando />;
  if (erro || !aluno) return <MensagemErro mensagem={erro || "Aluno não encontrado."} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-titulo-pagina text-texto">Editar ficha de {aluno.nome}</h1>
        <p className="mt-1 text-corpo-sm text-texto-secundario">
          A turma muda pela transferência, na ficha do aluno.
        </p>
      </div>
      <FormularioAluno aluno={aluno} />
    </div>
  );
}

export default function PaginaEditarAluno() {
  return (
    <ApenasPerfis perfis={["ADMIN", "COORDENADOR"]}>
      <EdicaoAluno />
    </ApenasPerfis>
  );
}
