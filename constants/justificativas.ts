import type { StatusJustificativa } from "@/types/justificativa";

/** Rótulo e cor do selo de cada situação da justificativa. */
export const STATUS_JUSTIFICATIVA: Record<
  StatusJustificativa,
  { rotulo: string; variante: "aviso" | "sucesso" | "perigo" }
> = {
  PENDENTE: { rotulo: "Justificativa pendente", variante: "aviso" },
  APROVADA: { rotulo: "Falta justificada", variante: "sucesso" },
  REJEITADA: { rotulo: "Justificativa rejeitada", variante: "perigo" },
};
