"use client";

import { ROTAS } from "@/constants/rotas";
import { destinoDoMenu } from "@/hooks/useVoltar";
import { ApenasPerfis } from "@/components/layout/ApenasPerfis";
import { BotaoVoltar } from "@/components/layout/BotaoVoltar";
import { FormularioAluno } from "../_components/FormularioAluno";

export default function PaginaNovoAluno() {
  return (
    <ApenasPerfis perfis={["ADMIN", "COORDENADOR"]}>
      <div className="space-y-6">
        <BotaoVoltar padrao={destinoDoMenu(ROTAS.alunos)} />
        <div>
          <h1 className="text-titulo-pagina text-texto">Novo aluno</h1>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            Ficha cadastral do aluno. Os campos com * são obrigatórios.
          </p>
        </div>
        <FormularioAluno />
      </div>
    </ApenasPerfis>
  );
}
