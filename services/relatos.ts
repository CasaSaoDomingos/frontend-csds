import { api } from "@/services/api";
import type {
  FiltrosRelatos,
  ListaRelatosResponse,
  NovoRelatoPayload,
  Relato,
} from "@/types/relato";

type RespostaBrutaLista =
  | Relato[]
  | {
      data?: Relato[];
      dados?: Relato[];
      items?: Relato[];
      total?: number;
      pagina?: number;
      page?: number;
      limite?: number;
      limit?: number;
      totalPaginas?: number;
      totalPages?: number;
      meta?: {
        total?: number;
        page?: number;
        pagina?: number;
        limit?: number;
        limite?: number;
        totalPages?: number;
        totalPaginas?: number;
      };
    };

export async function listarRelatos(
  filtros: FiltrosRelatos = {},
): Promise<ListaRelatosResponse> {
  const params = new URLSearchParams();
  if (filtros.status) params.set("status", filtros.status);
  if (filtros.de) params.set("de", filtros.de);
  if (filtros.ate) params.set("ate", filtros.ate);
  if (filtros.pagina) params.set("pagina", String(filtros.pagina));
  if (filtros.limite) params.set("limite", String(filtros.limite));

  const query = params.toString();
  const resposta = await api<RespostaBrutaLista>(
    `/relatorios-comportamento${query ? `?${query}` : ""}`,
  );

  if (Array.isArray(resposta)) {
    const limite = filtros.limite ?? (resposta.length || 10);
    return {
      dados: resposta,
      total: resposta.length,
      pagina: filtros.pagina ?? 1,
      limite,
      totalPaginas: Math.max(1, Math.ceil(resposta.length / limite)),
    };
  }

  const dados = resposta.dados ?? resposta.data ?? resposta.items ?? [];
  const meta = resposta.meta;
  const limite = meta?.limite ?? meta?.limit ?? resposta.limite ?? resposta.limit ?? filtros.limite ?? 10;
  const total = meta?.total ?? resposta.total ?? dados.length;
  const pagina = meta?.pagina ?? meta?.page ?? resposta.pagina ?? resposta.page ?? filtros.pagina ?? 1;
  const totalPaginas =
    meta?.totalPaginas ??
    meta?.totalPages ??
    resposta.totalPaginas ??
    resposta.totalPages ??
    Math.max(1, Math.ceil(total / limite));

  return { dados, total, pagina, limite, totalPaginas };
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
