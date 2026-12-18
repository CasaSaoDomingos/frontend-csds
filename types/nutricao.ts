/** Tipos do acompanhamento nutricional: medições, alertas, planos alimentares e metas. */

/** Pessoa ou registro resumido que a API devolve junto ({ id, nome }). */
export type Referencia = { id: string; nome: string };

export type Medicao = {
  id: string;
  data: string;
  pesoKg: number;
  alturaM: number;
  /** Calculado pela API. Vem null se a altura não permitir o cálculo. */
  imc: number | null;
  createdAt: string;
  crianca: Referencia;
  registradoPor: Referencia | null;
};

export type NovaMedicao = {
  criancaId: string;
  pesoKg: number;
  alturaM: number;
  /** "AAAA-MM-DD". Sem data, a API usa hoje. */
  data?: string;
};

export type AlertaNutricional = {
  id: string;
  descricao: string;
  resolvido: boolean;
  resolvidoEm: string | null;
  createdAt: string;
  crianca: Referencia;
  resolvidoPor: Referencia | null;
};

export type PlanoAlimentar = {
  id: string;
  orientacoes: string;
  restricoes: string | null;
  vigenteDe: string;
  vigenteAte: string | null;
  ativo: boolean;
  encerradoEm: string | null;
  createdAt: string;
  crianca: Referencia;
  criadoPor: Referencia | null;
  encerradoPor: Referencia | null;
};

export type DadosPlano = {
  orientacoes: string;
  restricoes?: string | null;
  /** "AAAA-MM-DD". */
  vigenteDe?: string;
  vigenteAte?: string | null;
};

export type TipoMeta = "PESO" | "IMC";
export type SituacaoMeta = "EM_ANDAMENTO" | "ATINGIDA" | "NAO_ATINGIDA" | "CANCELADA";

export type MetaNutricional = {
  id: string;
  tipo: TipoMeta;
  /** Valor da última medição quando a meta foi criada. */
  valorInicial: number | null;
  valorAlvo: number;
  prazo: string;
  situacao: SituacaoMeta;
  observacao: string | null;
  encerradaEm: string | null;
  crianca: Referencia;
  encerradaPor: Referencia | null;
  /** Peso ou IMC da última medição. */
  valorAtual: number | null;
  medidoEm: string | null;
  /** De 0 a 100. Null quando não há medição para comparar. */
  progresso: number | null;
  alvoAlcancado: boolean;
  prazoVencido: boolean;
};

export type NovaMeta = {
  criancaId: string;
  tipo: TipoMeta;
  valorAlvo: number;
  /** "AAAA-MM-DD". */
  prazo: string;
  observacao?: string | null;
};

/** O que dá para ajustar numa meta em andamento. O tipo e o valor inicial não mudam. */
export type EdicaoMeta = {
  valorAlvo?: number;
  /** "AAAA-MM-DD". */
  prazo?: string;
  /** Texto vazio apaga a observação. */
  observacao?: string;
};
