import type { Parentesco } from "@/types/responsavel";

/** Rótulo em português de cada parentesco aceito pela API. */
export const ROTULO_PARENTESCO: Record<Parentesco, string> = {
  MAE: "Mãe",
  PAI: "Pai",
  AVO: "Avô",
  AVOZINHA: "Avó",
  TIO: "Tio",
  TIA: "Tia",
  RESPONSAVEL_LEGAL: "Responsável legal",
  OUTRO: "Outro",
};

export const OPCOES_PARENTESCO = Object.entries(ROTULO_PARENTESCO).map(([valor, rotulo]) => ({
  valor,
  rotulo,
}));
