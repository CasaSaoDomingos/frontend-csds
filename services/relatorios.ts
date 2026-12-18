import { api } from "@/services/api";
import type { AnaliseSocial, FiltrosAnaliseSocial } from "@/types/analise-social";

export function buscarAnaliseSocial(filtros: FiltrosAnaliseSocial = {}) {
  const params = new URLSearchParams();
  if (filtros.ano) params.set("ano", String(filtros.ano));
  if (filtros.serie) params.set("serie", filtros.serie);
  if (filtros.bairro) params.set("bairro", filtros.bairro);
  return api<AnaliseSocial>(`/relatorios/analise-social?${params}`);
}
