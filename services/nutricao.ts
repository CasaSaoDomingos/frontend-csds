import { api } from "@/services/api";
import type { Paginado } from "@/types/api";
import type {
  AlertaNutricional,
  DadosPlano,
  EdicaoMeta,
  Medicao,
  MetaNutricional,
  NovaMedicao,
  NovaMeta,
  PlanoAlimentar,
  SituacaoMeta,
} from "@/types/nutricao";

type FiltrosMedicoes = {
  criancaId?: string;
  ordem?: "asc" | "desc";
  page?: number;
  limit?: number;
};

export function listarMedicoes(filtros: FiltrosMedicoes = {}) {
  const params = new URLSearchParams();
  if (filtros.criancaId) params.set("criancaId", filtros.criancaId);
  if (filtros.ordem) params.set("ordem", filtros.ordem);
  params.set("page", String(filtros.page ?? 1));
  params.set("limit", String(filtros.limit ?? 10));
  return api<Paginado<Medicao>>(`/nutricao/registros?${params}`);
}

/**
 * Registra a medição. Se o IMC ficou menor que o da medição anterior, a API abre um alerta
 * sozinha e o devolve em `alerta`.
 */
export function registrarMedicao(medicao: NovaMedicao) {
  return api<{ registro: Medicao; alerta: AlertaNutricional | null }>("/nutricao/registros", {
    method: "POST",
    body: medicao,
  });
}

export function excluirMedicao(id: string) {
  return api<void>(`/nutricao/registros/${id}`, { method: "DELETE" });
}

type FiltrosAlertas = { criancaId?: string; resolvido?: boolean; page?: number; limit?: number };

export function listarAlertas(filtros: FiltrosAlertas = {}) {
  const params = new URLSearchParams();
  if (filtros.criancaId) params.set("criancaId", filtros.criancaId);
  if (filtros.resolvido !== undefined) params.set("resolvido", String(filtros.resolvido));
  params.set("page", String(filtros.page ?? 1));
  params.set("limit", String(filtros.limit ?? 10));
  return api<Paginado<AlertaNutricional>>(`/nutricao/alertas?${params}`);
}

export async function criarAlerta(criancaId: string, descricao: string) {
  const resposta = await api<{ alerta: AlertaNutricional }>("/nutricao/alertas", {
    method: "POST",
    body: { criancaId, descricao },
  });
  return resposta.alerta;
}

export async function resolverAlerta(id: string) {
  const resposta = await api<{ alerta: AlertaNutricional }>(`/nutricao/alertas/${id}/resolucao`, {
    method: "PUT",
  });
  return resposta.alerta;
}

export function listarPlanos(criancaId: string) {
  return api<PlanoAlimentar[]>(`/nutricao/planos?criancaId=${criancaId}`);
}

/** Criar um plano novo encerra o plano ativo anterior (a API faz isso). */
export async function criarPlano(criancaId: string, dados: DadosPlano) {
  const resposta = await api<{ plano: PlanoAlimentar }>("/nutricao/planos", {
    method: "POST",
    body: { criancaId, ...dados },
  });
  return resposta.plano;
}

export async function editarPlano(id: string, dados: Partial<DadosPlano>) {
  const resposta = await api<{ plano: PlanoAlimentar }>(`/nutricao/planos/${id}`, {
    method: "PUT",
    body: dados,
  });
  return resposta.plano;
}

export function encerrarPlano(id: string) {
  return api<{ plano: PlanoAlimentar }>(`/nutricao/planos/${id}/encerramento`, { method: "PUT" });
}

export function listarMetas(criancaId: string) {
  return api<MetaNutricional[]>(`/nutricao/metas?criancaId=${criancaId}`);
}

export async function criarMeta(meta: NovaMeta) {
  const resposta = await api<{ meta: MetaNutricional }>("/nutricao/metas", {
    method: "POST",
    body: meta,
  });
  return resposta.meta;
}

/** Ajusta valor-alvo, prazo ou observação. Só metas em andamento (as encerradas dão 409). */
export async function atualizarMeta(id: string, dados: EdicaoMeta) {
  const resposta = await api<{ meta: MetaNutricional }>(`/nutricao/metas/${id}`, {
    method: "PUT",
    body: dados,
  });
  return resposta.meta;
}

export function encerrarMeta(id: string, situacao: Exclude<SituacaoMeta, "EM_ANDAMENTO">) {
  return api<{ meta: MetaNutricional }>(`/nutricao/metas/${id}/encerramento`, {
    method: "PUT",
    body: { situacao },
  });
}
