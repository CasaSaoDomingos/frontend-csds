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

/** Data local → "AAAA-MM-DD", sem passar por UTC (à noite, o UTC já seria o dia seguinte). */
export function paraIsoLocal(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

/** Domingo da semana da data, à meia-noite local. */
export function inicioDaSemana(referencia: Date): Date {
  const copia = new Date(referencia.getFullYear(), referencia.getMonth(), referencia.getDate());
  copia.setDate(copia.getDate() - copia.getDay());
  return copia;
}

/** Nova data somando (ou subtraindo, com número negativo) dias, à meia-noite local. */
export function adicionarDias(data: Date, dias: number): Date {
  const copia = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  copia.setDate(copia.getDate() + dias);
  return copia;
}
