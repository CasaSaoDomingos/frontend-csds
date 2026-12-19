import { adicionarDias, formatarData, paraIsoLocal } from "@/lib/datas";
import type { SessaoAula } from "@/types/calendario";

/** Marca que a página foi aberta por um cartão do painel: ela mostra "Voltar para Painel". */
export function doPainel(rota: string, filtros: Record<string, string> = {}) {
  return `${rota}?${new URLSearchParams({ ...filtros, origem: "painel" }).toString()}`;
}

/** "AAAA-MM-DD" de `dias` depois (ou antes, se negativo) de `hoje` (também "AAAA-MM-DD"). */
export function diasDepois(hoje: string, dias: number) {
  return paraIsoLocal(adicionarDias(new Date(`${hoje}T12:00:00`), dias));
}

/** Aulas da mais antiga para a mais nova. */
export function emOrdem<T extends { data: string; horaInicio: string }>(sessoes: T[]) {
  return [...sessoes].sort((a, b) => a.data.localeCompare(b.data) || a.horaInicio.localeCompare(b.horaInicio));
}

/** Uma aula como item de lista: "Futsal · Manhã A" e "18/12/2026 · 08:00–09:30". */
export function itemDaAula(sessao: Pick<SessaoAula, "id" | "data" | "horaInicio" | "horaFim" | "oficina"> & { turma: { nome: string } | null }, href: string) {
  return {
    id: sessao.id,
    titulo: sessao.turma ? `${sessao.oficina.nome} · ${sessao.turma.nome}` : sessao.oficina.nome,
    detalhe: `${formatarData(sessao.data)} · ${sessao.horaInicio}–${sessao.horaFim}`,
    href,
  };
}
