/** Nomes dos meses e textos de período usados no ranking. */
export const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** Ex.: "19 de novembro de 2026" (diário), "novembro de 2026" ou "2026" (anual). */
export function textoPeriodo(ano: number, mes: number | null | undefined, dia?: number | null) {
  if (mes && dia) return `${dia} de ${MESES[mes - 1]} de ${ano}`;
  return mes ? `${MESES[mes - 1]} de ${ano}` : String(ano);
}
