import { api } from "@/services/api";
import type { Chamada, Marcacao, SessaoChamada } from "@/types/chamada";

type ListaOuPaginado<T> = T[] | { data?: T[] };

export async function listarSessoesPorData(
  dataIso: string,
): Promise<SessaoChamada[]> {
  const params = new URLSearchParams();
  params.set("de", dataIso);
  params.set("ate", dataIso);

  const resposta = await api<ListaOuPaginado<SessaoChamada>>(
    `/sessoes?${params.toString()}`,
  );

  if (Array.isArray(resposta)) return resposta;
  return Array.isArray(resposta.data) ? resposta.data : [];
}

/** Monta (ou atualiza) a lista da aula. Pode chamar toda vez que abrir a tela. */
export function abrirChamada(sessaoId: string) {
  return api<unknown>(`/sessoes/${sessaoId}/chamada`, { method: "POST" });
}

export function buscarChamada(sessaoId: string) {
  return api<Chamada>(`/sessoes/${sessaoId}/presencas`);
}

export function salvarChamada(sessaoId: string, presencas: Marcacao[]) {
  return api<Chamada>(`/sessoes/${sessaoId}/presencas`, {
    method: "PUT",
    body: { presencas },
  });
}
