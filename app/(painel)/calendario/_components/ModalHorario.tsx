"use client";

import { useState, type FormEvent } from "react";
import { DIAS_SEMANA } from "@/constants/diasSemana";
import { formatarData, paraIsoLocal } from "@/lib/datas";
import { agendarAulas, gerarSessoes, salvarHorario, trocarProfessoresHorario } from "@/services/calendario";
import type { HorarioAula, ProfessorResumo } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select, type OpcaoSelect } from "@/components/ui/Select";
import { ListaProfessores } from "./ListaProfessores";

type ModalHorarioProps = {
  /** null para agendar uma oficina nova. */
  horario: HorarioAula | null;
  opcoesOficinas: OpcaoSelect[];
  opcoesTurmas: OpcaoSelect[];
  professores: ProfessorResumo[];
  aoFechar: () => void;
  /** Chamado depois de salvar, para a página recarregar horários e aulas. */
  aoSalvar: () => void;
};

/** Mesmo limite da API para gerar aulas de uma vez. */
const MAX_DIAS_PERIODO = 366;
const DIA_MS = 24 * 60 * 60 * 1000;

/** Segunda primeiro: é a ordem em que a Casa pensa a semana. */
const DIAS_EM_ORDEM = [...DIAS_SEMANA.slice(1), DIAS_SEMANA[0]];
const OPCOES_DIA = DIAS_EM_ORDEM.map((d) => ({ valor: String(d.valor), rotulo: d.nome }));

/** "AAAA-MM-DD" → data UTC, para contar dias sem depender do fuso. */
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** Quantas vezes os dias escolhidos aparecem no período (sem descontar dias não letivos). */
function contarAulas(de: string, ate: string, dias: number[]) {
  if (!de || !ate || ate < de || dias.length === 0) return 0;
  let total = 0;
  for (let dia = utc(de); dia <= utc(ate); dia = new Date(dia.getTime() + DIA_MS)) {
    if (dias.includes(dia.getUTCDay())) total++;
  }
  return total;
}

/** [1, 3] → "Segunda e quarta". */
function listaDeDias(dias: number[]) {
  const nomes = DIAS_EM_ORDEM.filter((d) => dias.includes(d.valor)).map((d) => d.nome.replace("-feira", "").toLowerCase());
  const texto = nomes.length > 1 ? `${nomes.slice(0, -1).join(", ")} e ${nomes.at(-1)}` : (nomes[0] ?? "");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function mesmosProfessores(horario: HorarioAula, professorIds: string[]) {
  const atuais = horario.professores.map((p) => p.id);
  return atuais.length === professorIds.length && atuais.every((id) => professorIds.includes(id));
}

/**
 * Agenda uma oficina: escolhe a turma, o período, os dias da semana e o horário, e as aulas
 * já aparecem no calendário. Na edição, mexe em um horário só (um dia da semana).
 */
export function ModalHorario({
  horario,
  opcoesOficinas,
  opcoesTurmas,
  professores,
  aoFechar,
  aoSalvar,
}: ModalHorarioProps) {
  const editando = horario !== null;
  // Na edição, a oficina e a turma atuais ficam na lista mesmo que tenham sido desativadas depois.
  const oficinasDoSelect =
    horario && !opcoesOficinas.some((o) => o.valor === horario.oficina.id)
      ? [...opcoesOficinas, { valor: horario.oficina.id, rotulo: `${horario.oficina.nome} (desativada)` }]
      : opcoesOficinas;
  const turmasDoSelect =
    horario && !opcoesTurmas.some((o) => o.valor === horario.turma.id)
      ? [...opcoesTurmas, { valor: horario.turma.id, rotulo: `${horario.turma.nome} (desativada)` }]
      : opcoesTurmas;
  const [oficinaId, setOficinaId] = useState(horario?.oficina.id ?? "");
  const [turmaId, setTurmaId] = useState(horario?.turma.id ?? "");
  const [dias, setDias] = useState<number[]>(horario ? [horario.diaSemana] : []);
  const [horaInicio, setHoraInicio] = useState(horario?.horaInicio ?? "08:00");
  const [horaFim, setHoraFim] = useState(horario?.horaFim ?? "09:00");
  const [de, setDe] = useState(horario ? horario.vigenteDe.slice(0, 10) : paraIsoLocal(new Date()));
  const [ate, setAte] = useState(horario?.vigenteAte ? horario.vigenteAte.slice(0, 10) : "");
  const [professorIds, setProfessorIds] = useState<string[]>(horario ? horario.professores.map((p) => p.id) : []);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  /** Depois de agendar, o modal mostra quantas aulas foram criadas. */
  const [criadas, setCriadas] = useState<number | null>(null);

  const totalPrevisto = contarAulas(de, ate, dias);

  function alternarDia(dia: number) {
    setDias((atuais) => (atuais.includes(dia) ? atuais.filter((d) => d !== dia) : [...atuais, dia]));
  }

  function validar(): string {
    if (!oficinaId || !turmaId) return "Selecione a oficina e a turma.";
    if (dias.length === 0) return "Escolha ao menos um dia da semana.";
    if (!de || !ate) return "Informe a data inicial e a data final.";
    if (ate < de) return "A data final não pode ser antes da inicial.";
    if ((utc(ate).getTime() - utc(de).getTime()) / DIA_MS + 1 > MAX_DIAS_PERIODO) {
      return "O período pode ter no máximo um ano.";
    }
    if (totalPrevisto === 0) return "O período escolhido não tem nenhum dos dias marcados.";
    if (horaFim <= horaInicio) return "O horário final precisa ser depois do inicial.";
    if (professorIds.length === 0) return "Selecione ao menos um professor.";
    return "";
  }

  async function agendar() {
    const resposta = await agendarAulas({
      oficinaId,
      turmaId,
      diasSemana: dias,
      horaInicio,
      horaFim,
      vigenteDe: de,
      vigenteAte: ate,
      professorIds,
    });
    setCriadas(resposta.aulas.criadas);
  }

  async function editar(atual: HorarioAula) {
    await salvarHorario(atual.id, {
      oficinaId,
      turmaId,
      diaSemana: dias[0],
      horaInicio,
      horaFim,
      vigenteDe: de,
      vigenteAte: ate,
      professorIds,
    });
    // Na edição, os professores mudam por uma rota própria.
    if (!mesmosProfessores(atual, professorIds)) {
      await trocarProfessoresHorario(atual.id, professorIds);
    }
    // Mudar dia, oficina, turma ou período faz a API apagar as aulas futuras sem chamada.
    // Elas são geradas de novo aqui, do dia de hoje (ou do início, se for depois) até o fim.
    const mudouEstrutura =
      oficinaId !== atual.oficina.id ||
      turmaId !== atual.turma.id ||
      dias[0] !== atual.diaSemana ||
      de !== atual.vigenteDe.slice(0, 10) ||
      ate !== (atual.vigenteAte?.slice(0, 10) ?? "");
    const hoje = paraIsoLocal(new Date());
    const inicio = de > hoje ? de : hoje;
    if (mudouEstrutura && inicio <= ate) {
      await gerarSessoes({ de: inicio, ate, horarioIds: [atual.id] });
    }
    aoSalvar();
    aoFechar();
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const problema = validar();
    if (problema) {
      setErro(problema);
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      if (horario) await editar(horario);
      else {
        await agendar();
        aoSalvar();
      }
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  }

  if (criadas !== null) {
    return (
      <Modal aberto aoFechar={aoFechar} titulo="Aulas agendadas">
        <div className="space-y-4">
          <div className="rounded-input bg-verde-suave p-4 text-corpo-sm text-texto">
            <p className="font-bold">
              {criadas === 1 ? "1 aula agendada." : `${criadas} aulas agendadas.`}
            </p>
            <p className="mt-1">
              {listaDeDias(dias)}, das {horaInicio} às {horaFim}, de {formatarData(utc(de).toISOString())} a{" "}
              {formatarData(utc(ate).toISOString())}. Os dias não letivos ficaram de fora.
            </p>
          </div>
          <div className="flex justify-end">
            <Botao onClick={aoFechar}>Fechar</Botao>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo={editando ? "Editar horário" : "Novo horário"}>
      <form onSubmit={salvar} className="space-y-4">
        {!editando && (
          <p className="text-corpo-sm text-texto-secundario">
            Escolha a oficina, o período e os dias da semana. As aulas aparecem no calendário na hora, já sem os dias
            não letivos.
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Oficina"
            placeholder="Selecione a oficina"
            opcoes={oficinasDoSelect}
            value={oficinaId}
            onChange={(e) => setOficinaId(e.target.value)}
            required
          />
          <Select
            label="Turma"
            placeholder="Selecione a turma"
            opcoes={turmasDoSelect}
            value={turmaId}
            onChange={(e) => setTurmaId(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="De" type="date" value={de} onChange={(e) => setDe(e.target.value)} required />
          <Input label="Até" type="date" value={ate} min={de} onChange={(e) => setAte(e.target.value)} required />
        </div>

        {editando ? (
          <Select
            label="Dia da semana"
            opcoes={OPCOES_DIA}
            value={String(dias[0])}
            onChange={(e) => setDias([Number(e.target.value)])}
            required
          />
        ) : (
          <fieldset>
            <legend className="mb-2 text-corpo-sm font-medium text-texto">Dias da semana</legend>
            <div className="flex flex-wrap gap-2">
              {DIAS_EM_ORDEM.map((dia) => {
                const marcado = dias.includes(dia.valor);
                return (
                  <label
                    key={dia.valor}
                    title={dia.nome}
                    className={`cursor-pointer select-none rounded-botao border px-3 py-1.5 text-corpo-sm font-bold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-secundaria ${
                      marcado
                        ? "border-primaria bg-primaria text-superficie"
                        : "border-divisor text-texto hover:bg-fundo"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={marcado}
                      onChange={() => alternarDia(dia.valor)}
                    />
                    {dia.curto}
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Início" type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} required />
          <Input label="Fim" type="time" value={horaFim} onChange={(e) => setHoraFim(e.target.value)} required />
        </div>

        <div className="max-h-40 overflow-y-auto rounded-input border border-divisor p-3">
          <ListaProfessores professores={professores} selecionados={professorIds} aoMudar={setProfessorIds} />
        </div>

        {!editando && totalPrevisto > 0 && (
          <p className="rounded-input bg-fundo p-3 text-corpo-sm text-texto">
            {listaDeDias(dias)}, das {horaInicio} às {horaFim}:{" "}
            <strong>{totalPrevisto === 1 ? "1 aula" : `até ${totalPrevisto} aulas`}</strong> no período.
          </p>
        )}

        {erro && <MensagemErro mensagem={erro} />}

        <div className="flex justify-end gap-3 pt-2">
          <Botao variante="contorno" onClick={aoFechar} disabled={salvando}>
            Cancelar
          </Botao>
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : editando ? "Salvar horário" : "Agendar aulas"}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}
