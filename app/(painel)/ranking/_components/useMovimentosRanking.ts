"use client";

import { useState } from "react";
import type { Ranking } from "@/types/ranking";

/** Como o aluno se mexeu desde a atualização anterior do ranking. */
export type Movimento = { tipo: "entrou" } | { tipo: "subiu" | "desceu"; casas: number };

/** Chave do movimento: o mesmo aluno pode estar em duas turmas (transferência). */
export const chaveMovimento = (turmaId: string, criancaId: string) => `${turmaId}:${criancaId}`;

function comparar(anterior: Ranking, atual: Ranking) {
  const movimentos = new Map<string, Movimento>();
  for (const turma of atual.turmas) {
    const antes = anterior.turmas.find((t) => t.turmaId === turma.turmaId);
    if (!antes) continue;
    const posicaoAntes = new Map(antes.ranking.map((item) => [item.criancaId, item.posicao]));
    for (const item of turma.ranking) {
      const chave = chaveMovimento(turma.turmaId, item.criancaId);
      const antiga = posicaoAntes.get(item.criancaId);
      if (antiga === undefined) movimentos.set(chave, { tipo: "entrou" });
      else if (antiga !== item.posicao) {
        movimentos.set(chave, { tipo: item.posicao < antiga ? "subiu" : "desceu", casas: Math.abs(antiga - item.posicao) });
      }
    }
  }
  return movimentos;
}

/**
 * Guarda o ranking anterior e diz quem subiu, desceu ou entrou quando chega um resultado novo
 * da mesma consulta (o ranking se atualiza sozinho). `filtros` identifica a consulta: trocar o
 * período ou a turma zera as marcações, porque aí a lista mudou por escolha de quem está vendo.
 */
export function useMovimentosRanking(dados: Ranking | null, filtros: string) {
  const [estado, setEstado] = useState<{
    atual: Ranking | null;
    filtros: string;
    /** Filtros trocados e a consulta nova ainda não chegou: a tela mostra o resultado antigo. */
    aguardando: boolean;
    movimentos: Map<string, Movimento>;
    mudouEm: Date | null;
  }>({ atual: dados, filtros, aguardando: false, movimentos: new Map(), mudouEm: null });

  // Ajuste de estado durante a renderização: só roda quando muda o resultado ou os filtros.
  const resultadoNovo = dados !== estado.atual;
  if (filtros !== estado.filtros) {
    setEstado({ atual: dados, filtros, aguardando: !resultadoNovo, movimentos: new Map(), mudouEm: null });
  } else if (resultadoNovo) {
    // Só compara resultados da mesma consulta: o primeiro depois de trocar o filtro é o ponto de partida.
    const anterior = !estado.aguardando && estado.atual && dados ? estado.atual : null;
    setEstado({
      atual: dados,
      filtros,
      aguardando: false,
      movimentos: anterior && dados ? comparar(anterior, dados) : new Map(),
      mudouEm: anterior ? new Date() : estado.mudouEm,
    });
  }

  return { movimentos: estado.movimentos, mudouEm: estado.mudouEm };
}
