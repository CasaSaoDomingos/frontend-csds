/** Formata números no padrão brasileiro (vírgula decimal). */
export function formatarNumero(valor: number, casas = 1) {
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}
