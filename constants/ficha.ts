import type { OpcaoSelect } from "@/components/ui/Select";

/** Opções da ficha cadastral do aluno (as mesmas que o backend aceita). */

export const OPCOES_SEXO: OpcaoSelect[] = [
  { valor: "F", rotulo: "Feminino" },
  { valor: "M", rotulo: "Masculino" },
];

export const OPCOES_COR_RACA: OpcaoSelect[] = [
  "Amarela",
  "Branca",
  "Indígena",
  "Parda",
  "Preta",
  "Não declarado",
].map((cor) => ({ valor: cor, rotulo: cor }));

export const OPCOES_NACIONALIDADE: OpcaoSelect[] = [
  { valor: "Brasileira", rotulo: "Brasileira" },
  { valor: "Estrangeira", rotulo: "Estrangeira" },
];

export const OPCOES_UF: OpcaoSelect[] = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
].map((uf) => ({ valor: uf, rotulo: uf }));
