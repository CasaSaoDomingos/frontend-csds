"use client";

import { useState, type FormEvent } from "react";
import { DIAS_SEMANA } from "@/constants/diasSemana";
import { paraIsoLocal } from "@/lib/datas";
import { salvarHorario, trocarProfessoresHorario } from "@/services/calendario";
import type { HorarioAula, ProfessorResumo } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select, type OpcaoSelect } from "@/components/ui/Select";

type ModalHorarioProps = {
  /** null para criar um horário novo. */
  horario: HorarioAula | null;
  opcoesOficinas: OpcaoSelect[];
  opcoesTurmas: OpcaoSelect[];
  professores: ProfessorResumo[];
  aoFechar: () => void;
  aoSalvar: () => void;
};

function mesmosProfessores(horario: HorarioAula, professorIds: string[]) {
  const atuais = horario.professores.map((p) => p.id);
  return atuais.length === professorIds.length && atuais.every((id) => professorIds.includes(id));
}

const OPCOES_DIA = DIAS_SEMANA.map((d) => ({ valor: String(d.valor), rotulo: d.nome }));

/** Cria ou edita um horário da grade semanal. Trocar os professores aqui vale para todas as semanas. */
export function ModalHorario({
  horario,
  opcoesOficinas,
  opcoesTurmas,
  professores,
  aoFechar,
  aoSalvar,
}: ModalHorarioProps) {
  const [oficinaId, setOficinaId] = useState(horario?.oficina.id ?? "");
  const [turmaId, setTurmaId] = useState(horario?.turma.id ?? "");
  const [diaSemana, setDiaSemana] = useState(horario ? String(horario.diaSemana) : "1");
  const [horaInicio, setHoraInicio] = useState(horario?.horaInicio ?? "08:00");
  const [horaFim, setHoraFim] = useState(horario?.horaFim ?? "09:00");
  const [vigenteDe, setVigenteDe] = useState(horario ? horario.vigenteDe.slice(0, 10) : paraIsoLocal(new Date()));
  const [professorIds, setProfessorIds] = useState<string[]>(horario ? horario.professores.map((p) => p.id) : []);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  function alternarProfessor(idProfessor: string) {
    setProfessorIds((anteriores) =>
      anteriores.includes(idProfessor)
        ? anteriores.filter((id) => id !== idProfessor)
        : [...anteriores, idProfessor],
    );
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!oficinaId || !turmaId) {
      setErro("Selecione a oficina e a turma.");
      return;
    }
    if (professorIds.length === 0) {
      setErro("Selecione ao menos um professor.");
      return;
    }

    setSalvando(true);
    setErro("");

    try {
      await salvarHorario(horario?.id ?? null, {
        oficinaId,
        turmaId,
        diaSemana: Number(diaSemana),
        horaInicio,
        horaFim,
        vigenteDe,
        professorIds,
      });
      // Na edição, os professores mudam por uma rota própria.
      if (horario && !mesmosProfessores(horario, professorIds)) {
        await trocarProfessoresHorario(horario.id, professorIds);
      }
      aoSalvar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Não foi possível salvar o horário.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo={horario ? "Editar horário" : "Novo horário"}>
      <form onSubmit={salvar} className="space-y-4">
        {erro && <MensagemErro mensagem={erro} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Oficina"
            placeholder="Selecione a oficina"
            opcoes={opcoesOficinas}
            value={oficinaId}
            onChange={(e) => setOficinaId(e.target.value)}
            required
          />
          <Select
            label="Turma"
            placeholder="Selecione a turma"
            opcoes={opcoesTurmas}
            value={turmaId}
            onChange={(e) => setTurmaId(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Dia da semana"
            opcoes={OPCOES_DIA}
            value={diaSemana}
            onChange={(e) => setDiaSemana(e.target.value)}
            required
          />
          <Input
            label="Vigente a partir de"
            type="date"
            value={vigenteDe}
            onChange={(e) => setVigenteDe(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Hora de início"
            type="time"
            value={horaInicio}
            onChange={(e) => setHoraInicio(e.target.value)}
            required
          />
          <Input
            label="Hora de término"
            type="time"
            value={horaFim}
            onChange={(e) => setHoraFim(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <p className="text-corpo-sm font-medium text-texto">Professores</p>
          {professores.length === 0 ? (
            <p className="text-corpo-sm text-texto-secundario">Nenhum professor disponível.</p>
          ) : (
            <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-input border border-divisor p-3">
              {professores.map((prof) => (
                <label key={prof.id} className="flex cursor-pointer items-center gap-2 text-corpo-sm text-texto">
                  <input
                    type="checkbox"
                    checked={professorIds.includes(prof.id)}
                    onChange={() => alternarProfessor(prof.id)}
                  />
                  <span>{prof.nome}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Botao variante="contorno" onClick={aoFechar} disabled={salvando}>
            Cancelar
          </Botao>
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar horário"}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}
