/** Tipos do dashboard de análise social (GET /relatorios/analise-social). */

export type ItemContagem = {
  rotulo: string;
  quantidade: number;
  /** Percentual sobre o total de alunos, com uma casa decimal. */
  percentual: number;
};

export type QuantidadePercentual = { quantidade: number; percentual: number };

export type AnaliseSocial = {
  filtros: { ano: number; serie: string | null; bairro: string | null };
  opcoes: { anos: number[]; series: string[]; bairros: string[] };
  geradoEm: string;
  cards: {
    totalAlunos: number;
    bolsaFamilia: QuantidadePercentual;
    comDeficiencia: QuantidadePercentual;
    mediaPessoasPorCasa: { valor: number | null; informados: number };
    precisamTransporte: QuantidadePercentual;
    frequencia: { taxaMedia: number | null; abaixoDoLimite: number; limite: number; alunosComChamada: number };
  };
  perfilAlunos: { idade: ItemContagem[]; genero: ItemContagem[]; racaCor: ItemContagem[] };
  perfilFamilias: {
    escolaridadePais: { rotulo: string; quantidade: number }[];
    profissoes: { rotulo: string; quantidade: number }[];
    tamanhoFamilias: ItemContagem[];
  };
  origem: { porBairro: ItemContagem[]; escolas: ItemContagem[] };
  saude: { condicoes: ItemContagem[]; comAlgumaCondicao: ItemContagem; restricoesAlimentares: ItemContagem[] };
  vulnerabilidade: {
    distribuicao: (ItemContagem & { nivel: "BAIXA" | "MEDIA" | "ALTA" })[];
    mediaPontos: number | null;
    indiceMedioPercentual: number | null;
  };
};

export type FiltrosAnaliseSocial = { ano?: number; serie?: string; bairro?: string };
