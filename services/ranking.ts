import { api } from "@/services/api";
import type { Paginado } from "@/types/api";
import type { Fechamento, FechamentoResumo, Ranking, SituacaoFechamento } from "@/types/ranking";

type FiltrosRanking = { ano: number; mes?: number; dia?: number; turmaId?: string };

/** Sem `mes`, a API devolve o ranking anual; com `mes` e `dia`, o de um dia só. */
export function buscarRanking({ ano, mes, dia, turmaId }: FiltrosRanking) {
  const params = new URLSearchParams({ ano: String(ano), limite: "50" });
  if (mes) params.set("mes", String(mes));
  if (mes && dia) params.set("dia", String(dia));
  if (turmaId) params.set("turmaId", turmaId);
  return api<Ranking>(`/rankings/comportamento?${params}`);
}

export function listarFechamentos(ano: number, page = 1) {
  return api<Paginado<FechamentoResumo>>(`/rankings/comportamento/fechamentos?ano=${ano}&page=${page}&limit=10`);
}

export function buscarFechamento(id: string) {
  return api<Fechamento>(`/rankings/comportamento/fechamentos/${id}`);
}

/** Pergunta antes de fechar: a tela mostra o motivo em vez de mandar um pedido que seria recusado. */
export function buscarSituacaoFechamento(ano: number, mes?: number) {
  const params = new URLSearchParams({ ano: String(ano) });
  if (mes) params.set("mes", String(mes));
  return api<SituacaoFechamento>(`/rankings/comportamento/fechamentos/situacao?${params}`);
}

/** Tira a "foto oficial" do período. Só funciona depois que o período terminou. */
export function fecharPeriodo(ano: number, mes?: number) {
  return api<{ fechamento: Fechamento }>("/rankings/comportamento/fechamentos", {
    method: "POST",
    body: mes ? { ano, mes } : { ano },
  });
}

/** Só ADMIN. O motivo tem de 3 a 500 caracteres. */
export function reabrirFechamento(id: string, motivo: string) {
  return api<{ fechamento: Fechamento }>(`/rankings/comportamento/fechamentos/${id}/reabertura`, {
    method: "POST",
    body: { motivo },
  });
}
