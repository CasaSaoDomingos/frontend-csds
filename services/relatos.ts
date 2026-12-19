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

/** Todos os relatos dos filtros, de todas as páginas (para o PDF da lista). */
export async function buscarTodosRelatos(
  filtros: Omit<FiltrosRelatos, "pagina" | "limite"> = {},
): Promise<Relato[]> {
  const relatos: Relato[] = [];
  for (let pagina = 1; ; pagina++) {
    // 100 é o máximo por página que a API aceita.
    const resposta = await listarRelatos({ ...filtros, pagina, limite: 100 });
    relatos.push(...resposta.dados);
    if (pagina >= resposta.totalPaginas) return relatos;
  }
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
