"use client";

import { useParams } from "next/navigation";
import { useConsulta } from "@/hooks/useConsulta";
import { buscarAluno } from "@/services/alunos";
import { ApenasPerfis } from "@/components/layout/ApenasPerfis";
import { BotaoVoltar } from "@/components/layout/BotaoVoltar";
import { Carregando } from "@/components/ui/Carregando";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { FormularioAluno } from "../../_components/FormularioAluno";

function EdicaoAluno() {
  const { id } = useParams<{ id: string }>();
  const { dados: aluno, erro, carregando } = useConsulta(["aluno", id], () => buscarAluno(id));

  const voltar = <BotaoVoltar padrao={{ href: `/alunos/${id}`, nome: "a ficha do aluno" }} />;

  if (carregando) return <Carregando />;
  if (erro || !aluno) {
    return (
      <div className="flex flex-col gap-4">
        {voltar}
        <MensagemErro mensagem={erro || "Aluno não encontrado."} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {voltar}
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
