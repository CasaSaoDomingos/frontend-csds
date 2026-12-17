/** "83999990000" -> "(83) 99999-0000"; "8333334444" -> "(83) 3333-4444". */
export function formatarTelefone(digitos?: string | null) {
  if (!digitos) return digitos;
  const d = digitos.replace(/\D/g, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return digitos;
}
