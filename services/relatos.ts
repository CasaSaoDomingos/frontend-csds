import { api } from "@/services/api";
import type { Paginado } from "@/types/api";
import type {
  FiltrosRelatos,
  ListaRelatosResponse,
  NovoRelatoPayload,
  Relato,
} from "@/types/relato";

export async function listarRelatos(
  filtros: FiltrosRelatos = {},
): Promise<ListaRelatosResponse> {
  const params = new URLSearchParams();
  if (filtros.status) params.set("status", filtros.status);
  if (filtros.de) params.set("de", filtros.de);
  if (filtros.ate) params.set("ate", filtros.ate);
  if (filtros.pagina) params.set("page", String(filtros.pagina));
  if (filtros.limite) params.set("limit", String(filtros.limite));

  const query = params.toString();
  const resposta = await api<Paginado<Relato>>(
    `/relatorios-comportamento${query ? `?${query}` : ""}`,
  );

  return {
    dados: resposta.data,
    total: resposta.meta.total,
    pagina: resposta.meta.page,
    limite: resposta.meta.limit,
    totalPaginas: Math.max(1, resposta.meta.totalPages),
  };
}

export function buscarRelato(id: string) {
  return api<Relato>(`/relatorios-comportamento/${id}`);
}

export function criarRelato(payload: NovoRelatoPayload) {
  return api<Relato>("/relatorios-comportamento", {
    method: "POST",
    body: payload,
  });
}

export function registrarLeituraRelato(id: string) {
  return api<Relato>(`/relatorios-comportamento/${id}/leitura`, {
    method: "POST",
  });
}

export function registrarContatoRelato(id: string, observacao: string) {
  return api<Relato>(`/relatorios-comportamento/${id}/contato`, {
    method: "POST",
    body: { observacao },
  });
}
