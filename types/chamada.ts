import type { JustificativaResumo } from "@/types/justificativa";

export type StatusPresenca = "PENDENTE" | "PRESENTE" | "FALTOU";

export type Presenca = {
  id: string;
  status: StatusPresenca;
  comportamento: number | null;
  justificativa?: JustificativaResumo | null;
  crianca: {
    id: string;
    nome: string;
    dataNascimento: string;
  };
};

export type SessaoChamada = {
  id: string;
  data: string;
  horaInicio: string;
  horaFim: string;
  status: "AGENDADA" | "REALIZADA" | "CANCELADA";
  oficina: {
    id: string;
    nome: string;
  };
  turma: {
    id: string;
    nome: string;
  };
};

export type Chamada = {
  sessao: SessaoChamada;
  resumo: {
    total: number;
    presentes: number;
    faltas: number;
    pendentes: number;
    semAvaliacao: number;
  };
  presencas: Presenca[];
};

export type Marcacao = {
  criancaId: string;
  status: StatusPresenca;
  comportamento?: number | null;
};
