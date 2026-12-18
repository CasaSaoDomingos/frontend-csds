/** Relatório de frequência (GET /relatorios/frequencia). Taxa = presentes ÷ (presentes + faltas). */
export type AgrupamentoFrequencia = "crianca" | "oficina" | "turma" | "mes";

export type ContagemFrequencia = {
  presentes: number;
  faltas: number;
  faltasJustificadas: number;
  pendentes: number;
  /** Percentual com uma casa; null quando ainda não há chamada no período. */
  taxaPresenca: number | null;
};

export type LinhaFrequencia = ContagemFrequencia & {
  /** Id da criança, oficina ou turma; no agrupamento por mês, "AAAA-MM". */
  chave: string;
  nome: string;
};

export type RelatorioFrequencia = {
  periodo: { de: string; ate: string };
  agrupadoPor: AgrupamentoFrequencia;
  totais: ContagemFrequencia;
  linhas: LinhaFrequencia[];
};

export type FiltrosFrequencia = {
  agrupar: AgrupamentoFrequencia;
  de?: string;
  ate?: string;
  turmaId?: string;
  oficinaId?: string;
};
