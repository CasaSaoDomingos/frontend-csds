/** Parâmetros gerais do sistema (GET /configuracoes/parametrizacoes). */
export type ParametrosSistema = {
  anoLetivo: { inicio: string | null; fim: string | null };
  /** Percentual máximo de faltas. Abaixo de (100 - limiteFaltas)% de presença, o aluno entra no alerta. */
  limiteFaltas: number;
  limitePresenca: number;
  categoriasOficina: string[];
  regrasMatricula: {
    idadeMinima: number | null;
    idadeMaxima: number | null;
    maxOficinasPorCrianca: number | null;
  };
  atualizadoEm: string | null;
  atualizadoPor: { id: string; nome: string } | null;
};

/** Só os campos enviados mudam. Datas em "AAAA-MM-DD"; null apaga o valor. */
export type AtualizarParametros = {
  anoLetivo?: { inicio: string | null; fim: string | null };
  limiteFaltas?: number;
  categoriasOficina?: string[];
  regrasMatricula?: Partial<ParametrosSistema["regrasMatricula"]>;
};
