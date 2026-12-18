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

/** Ex.: "novembro de 2026" ou "2026" (anual). */
export function textoPeriodo(ano: number, mes: number | null | undefined) {
  return mes ? `${MESES[mes - 1]} de ${ano}` : String(ano);
}
