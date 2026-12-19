export type StatusSessao = "AGENDADA" | "REALIZADA" | "CANCELADA";

export type ProfessorResumo = {
  id: string;
  nome: string;
};

export type SessaoAula = {
  id: string;
  data: string;
  dataOriginal?: string | null;
  horaInicio: string;
  horaFim: string;
  status: StatusSessao;
  justificativa?: string | null;
  observacao?: string | null;
  oficina: {
    id: string;
    nome: string;
  };
  turma: {
    id: string;
    nome: string;
  };
  professores?: ProfessorResumo[];
};

export type HorarioAula = {
  id: string;
  diaSemana: number;
  horaInicio: string;
  horaFim: string;
  vigenteDe: string;
  vigenteAte?: string | null;
  ativo: boolean;
  oficina: {
    id: string;
    nome: string;
  };
  turma: {
    id: string;
    nome: string;
  };
  professores: ProfessorResumo[];
};

export type CriarOuEditarHorarioPayload = {
  oficinaId: string;
  turmaId: string;
  diaSemana: number;
  horaInicio: string;
  horaFim: string;
  vigenteDe: string;
  vigenteAte?: string | null;
  professorIds: string[];
};

/** POST /horarios/agendamento: um horário por dia da semana, todos no mesmo período. */
export type AgendarAulasPayload = {
  oficinaId: string;
  turmaId: string;
  diasSemana: number[];
  horaInicio: string;
  horaFim: string;
  vigenteDe: string;
  vigenteAte: string;
  professorIds: string[];
};

export type ResultadoAgendamento = {
  message?: string;
  horarios: HorarioAula[];
  aulas: { criadas: number; jaExistentes: number };
};

export type DiaNaoLetivo = {
  id: string;
  data: string;
  descricao: string;
  turma?: {
    id: string;
    nome: string;
  } | null;
};

export type CriarDiaNaoLetivoPayload = {
  data: string;
  descricao: string;
  turmaId?: string;
};

export type GerarSessoesPayload = {
  de: string;
  ate: string;
  /** Só gera as aulas destes horários. */
  horarioIds?: string[];
};

export type ResultadoGerarSessoes = {
  criadas: number;
  jaExistentes: number;
  message?: string;
};

export type RemarcarSessaoPayload = {
  data: string;
  horaInicio: string;
  horaFim: string;
  justificativa: string;
};

export type CancelarSessaoPayload = {
  justificativa: string;
};

/** Edição de uma aula. Data, horário e status não mudam por aqui (remarcar e cancelar). */
export type EditarSessaoPayload = {
  /** Texto vazio apaga a observação. */
  observacao?: string;
  oficinaId?: string;
  turmaId?: string;
};

export type OpcaoSimples = {
  id: string;
  nome: string;
  /** Só as turmas trazem: desativada não recebe horário novo. */
  ativa?: boolean;
};
