"use client";

import { formatarData } from "@/lib/datas";
import type { ProfessorResumo, SessaoAula, StatusSessao } from "@/types/calendario";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { ProfessoresSessao } from "./ProfessoresSessao";

const STATUS_SESSAO: Record<StatusSessao, { rotulo: string; variante: "sucesso" | "perigo" | "info" }> = {
  AGENDADA: { rotulo: "Agendada", variante: "info" },
  REALIZADA: { rotulo: "Realizada", variante: "sucesso" },
  CANCELADA: { rotulo: "Cancelada", variante: "perigo" },
};

type CartaoAulaProps = {
  aula: SessaoAula;
  podeEditar: boolean;
  professores: ProfessorResumo[];
  aoEditar: () => void;
  aoRemarcar: () => void;
  aoCancelar: () => void;
  aoExcluir: () => void;
  /** Chamado depois de trocar o professor, para a semana recarregar. */
  aoAlterar: () => void;
};

/** Uma aula na visão semanal. Coordenação e admin veem as ações das aulas agendadas. */
export function CartaoAula({
  aula,
  podeEditar,
  professores,
  aoEditar,
  aoRemarcar,
  aoCancelar,
  aoExcluir,
  aoAlterar,
}: CartaoAulaProps) {
  const status = STATUS_SESSAO[aula.status];

  return (
    <article className="space-y-2 rounded-input border border-divisor bg-fundo p-3">
      <div className="flex flex-wrap items-center justify-between gap-1">
        <span className="text-corpo-sm font-bold text-texto">
          {aula.horaInicio} – {aula.horaFim}
        </span>
        <Badge variante={status.variante}>{status.rotulo}</Badge>
      </div>

      <div>
        <p className="font-bold text-texto">{aula.oficina.nome}</p>
        <p className="text-corpo-sm text-texto-secundario">Turma: {aula.turma.nome}</p>
      </div>

      {aula.professores && aula.professores.length > 0 && (
        <p className="text-corpo-sm text-texto-secundario">
          Prof.: {aula.professores.map((p) => p.nome).join(", ")}
        </p>
      )}

      {aula.dataOriginal && (
        <p className="rounded-botao-sm bg-ambar-suave px-2 py-1 text-corpo-sm font-medium text-marrom-historico">
          Remarcada de {formatarData(aula.dataOriginal)}
        </p>
      )}

      {aula.observacao && <p className="text-corpo-sm text-texto">Obs.: {aula.observacao}</p>}

      {podeEditar && aula.status === "AGENDADA" && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          <Botao variante="contorno" tamanho="pequeno" onClick={aoEditar}>
            Editar
          </Botao>
          <Botao variante="contorno" tamanho="pequeno" onClick={aoRemarcar}>
            Remarcar
          </Botao>
          <ProfessoresSessao sessao={aula} professores={professores} aoAlterar={aoAlterar} />
          <Botao variante="perigo" tamanho="pequeno" onClick={aoCancelar}>
            Cancelar
          </Botao>
          <Botao variante="fantasma" tamanho="pequeno" onClick={aoExcluir}>
            Excluir
          </Botao>
        </div>
      )}
    </article>
  );
}
