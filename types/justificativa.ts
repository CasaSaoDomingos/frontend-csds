/** Justificativa de uma falta, registrada na chamada e avaliada pela coordenação. */
export type StatusJustificativa = "PENDENTE" | "APROVADA" | "REJEITADA";

/** Resumo que vem junto de cada presença da chamada. */
export type JustificativaResumo = {
  id: string;
  motivo: string;
  status: StatusJustificativa;
  avaliadaEm: string | null;
};

export type Justificativa = JustificativaResumo & {
  createdAt: string;
  registradaPor: { id: string; nome: string } | null;
  avaliadaPor: { id: string; nome: string } | null;
  presenca: {
    id: string;
    status: string;
    crianca: { id: string; nome: string };
    sessao: {
      id: string;
      data: string;
      oficina: { id: string; nome: string };
      turma: { id: string; nome: string };
    };
  };
};

export type FiltrosJustificativas = {
  status?: StatusJustificativa | "";
  de?: string;
  ate?: string;
  pagina?: number;
  limite?: number;
};
