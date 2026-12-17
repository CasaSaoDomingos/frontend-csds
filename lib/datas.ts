/** "2026-03-10T00:00:00.000Z" → "10/03/2026". Datas da API vêm à meia-noite UTC. */
export function formatarData(iso: string) {
  return new Date(iso).toLocaleDateString("pt-BR", { timeZone: "UTC" });
}

/** Data e hora (auditoria, último login) no fuso da Casa. */
export function formatarDataHora(iso: string) {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Fortaleza",
  });
}
