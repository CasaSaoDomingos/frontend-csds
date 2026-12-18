import { api } from "@/services/api";
import type { Paginado } from "@/types/api";
import type {
  DadosResponsavel,
  DadosVinculo,
  NovoResponsavel,
  Responsavel,
  ResponsavelDetalhe,
} from "@/types/responsavel";

/** Busca responsáveis já cadastrados pelo nome (para vincular a outra criança, como irmãos). */
export function buscarResponsaveis(q: string) {
  const params = new URLSearchParams({ q, limit: "10" });
  return api<Paginado<Responsavel>>(`/responsaveis?${params.toString()}`);
}

export function criarResponsavel(body: NovoResponsavel) {
  return api<{ message: string; responsavel: Responsavel }>("/responsaveis", { method: "POST", body });
}

/** Dados do responsável e as crianças vinculadas a ele (irmãos usam o mesmo cadastro). */
export function buscarResponsavel(id: string) {
  return api<ResponsavelDetalhe>(`/responsaveis/${id}`);
}

/** Corrige os dados do próprio responsável: a mudança vale para todas as crianças vinculadas. */
export function atualizarResponsavel(id: string, body: DadosResponsavel) {
  return api<{ message: string; responsavel: Responsavel }>(`/responsaveis/${id}`, { method: "PUT", body });
}

export function vincularResponsavel(criancaId: string, responsavelId: string, dados: DadosVinculo) {
  return api(`/criancas/${criancaId}/responsaveis`, {
    method: "POST",
    body: { responsavelId, ...dados },
  });
}

export function atualizarVinculo(criancaId: string, responsavelId: string, dados: Partial<DadosVinculo>) {
  return api(`/criancas/${criancaId}/responsaveis/${responsavelId}`, { method: "PUT", body: dados });
}

export function desvincularResponsavel(criancaId: string, responsavelId: string) {
  return api(`/criancas/${criancaId}/responsaveis/${responsavelId}`, { method: "DELETE" });
}
