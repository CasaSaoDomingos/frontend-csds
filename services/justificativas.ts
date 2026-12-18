import { api } from "@/services/api";
import type { Paginado } from "@/types/api";
import type {
  FiltrosJustificativas,
  Justificativa,
  StatusJustificativa,
} from "@/types/justificativa";

/** Coordenação e admin: lista as justificativas com filtros. */
export function listarJustificativas(filtros: FiltrosJustificativas = {}) {
  const params = new URLSearchParams();
  if (filtros.status) params.set("status", filtros.status);
  if (filtros.de) params.set("de", filtros.de);
  if (filtros.ate) params.set("ate", filtros.ate);
  params.set("page", String(filtros.pagina ?? 1));
  params.set("limit", String(filtros.limite ?? 10));
  return api<Paginado<Justificativa>>(`/justificativas?${params.toString()}`);
}

/** Professor da aula ou coordenação: justifica uma falta (reenviar troca o motivo). */
export function justificarFalta(presencaId: string, motivo: string) {
  return api<{ message: string; justificativa: Justificativa }>(
    `/presencas/${presencaId}/justificativa`,
    { method: "POST", body: { motivo } },
  );
}

/** Coordenação e admin: aprova ou rejeita. */
export function avaliarJustificativa(id: string, status: Exclude<StatusJustificativa, "PENDENTE">) {
  return api<{ message: string; justificativa: Justificativa }>(`/justificativas/${id}/avaliacao`, {
    method: "PUT",
    body: { status },
  });
}
