/** Tipos do ranking de comportamento e dos fechamentos oficiais. */

export type TipoRanking = "diario" | "mensal" | "anual";

export type ItemRanking = {
  /** Empate divide a posição: use sempre este campo, nunca o número da linha. */
  posicao: number;
  criancaId: string;
  nome: string;
  media: number;
  avaliacoes: number;
  /** % de presença no período. Null sem chamadas. No fechamento, pode não vir. */
  taxaPresenca?: number | null;
};

/** Quem teve chamada na turma mas ainda não tem avaliações suficientes (só a contagem). */
export type AbaixoDoMinimo = {
  criancaId: string;
  nome: string;
  avaliacoes: number;
};

export type RankingTurma = {
  turmaId: string;
  turma: string;
  ranking: ItemRanking[];
  /** Só vem para coordenação e admin. */
  abaixoDoMinimo?: AbaixoDoMinimo[];
};

export type Ranking = {
  tipo: TipoRanking;
  ano: number;
  mes: number | null;
  /** Só no ranking diário. */
  dia: number | null;
  /** true enquanto o período não terminou: o resultado ainda pode mudar. */
  parcial: boolean;
  limite: number;
  minimoAvaliacoes: number;
  turmas: RankingTurma[];
};

export type FechamentoResumo = {
  id: string;
  tipo: TipoRanking;
  ano: number;
  mes: number | null;
  minimoAvaliacoes: number;
  criadoEm: string;
  criadoPor: string | null;
  /** false quando o fechamento foi reaberto. */
  ativo: boolean;
  reabertoEm: string | null;
  totalColocados: number;
};

/** Se o período pode ser fechado agora e, se não puder, por quê (mesmas regras do fechamento). */
export type SituacaoFechamento = {
  tipo: "mensal" | "anual";
  ano: number;
  mes: number | null;
  podeFechar: boolean;
  motivo: string | null;
};

export type Fechamento = Omit<FechamentoResumo, "totalColocados"> & {
  reabertoPor: string | null;
  motivoReabertura: string | null;
  turmas: RankingTurma[];
};
