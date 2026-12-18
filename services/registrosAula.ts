import { api } from "@/services/api";
import type { Paginado } from "@/types/api";
import type { DadosRegistroAula, FiltrosRegistrosAula, RegistroAula } from "@/types/registroAula";

/** O professor recebe só os próprios registros (a API filtra). */
export function listarRegistrosAula(filtros: FiltrosRegistrosAula = {}) {
  const params = new URLSearchParams();
  if (filtros.sessaoId) params.set("sessaoId", filtros.sessaoId);
  if (filtros.criancaId) params.set("criancaId", filtros.criancaId);
  if (filtros.de) params.set("de", filtros.de);
  if (filtros.ate) params.set("ate", filtros.ate);
  params.set("page", String(filtros.pagina ?? 1));
  params.set("limit", String(filtros.limite ?? 100));
  return api<Paginado<RegistroAula>>(`/registros-aula?${params.toString()}`);
}

/** Registro feito a partir da chamada: a API pega a oficina e a data da sessão. */
export function criarRegistroAula(sessaoId: string, criancaId: string, dados: DadosRegistroAula) {
  return api<{ message: string; registro: RegistroAula }>("/registros-aula", {
    method: "POST",
    body: { sessaoId, criancaId, ...dados },
  });
}

export function atualizarRegistroAula(id: string, dados: DadosRegistroAula) {
  return api<{ message: string; registro: RegistroAula }>(`/registros-aula/${id}`, {
    method: "PUT",
    body: dados,
  });
}

export function excluirRegistroAula(id: string) {
  return api(`/registros-aula/${id}`, { method: "DELETE" });
}
