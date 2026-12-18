import { api } from "@/services/api";
import type { FiltrosFrequencia, RelatorioFrequencia } from "@/types/frequencia";

/** Coordenação e admin. Sem período, a API usa o mês atual. */
export function buscarFrequencia(filtros: FiltrosFrequencia) {
  const params = new URLSearchParams({ agrupar: filtros.agrupar });
  if (filtros.de) params.set("de", filtros.de);
  if (filtros.ate) params.set("ate", filtros.ate);
  if (filtros.turmaId) params.set("turmaId", filtros.turmaId);
  if (filtros.oficinaId) params.set("oficinaId", filtros.oficinaId);
  return api<RelatorioFrequencia>(`/relatorios/frequencia?${params.toString()}`);
}
