"use client";

import { useCallback } from "react";
import useSWR, { useSWRConfig, type Key } from "swr";

/**
 * Busca dados da API com SWR.
 *
 * A `chave` dá nome à consulta e leva os filtros que mudam o resultado:
 * `"turmas"`, `["aluno", id]`, `["alunos", { busca, pagina }]`.
 * Telas abertas ao mesmo tempo com a mesma chave fazem uma única requisição, e ao
 * voltar para uma tela os dados aparecem na hora enquanto são conferidos de novo.
 * Use `null` como chave para não buscar (ex.: perfil sem permissão).
 */
export function useConsulta<T>(
  chave: Key,
  buscar: () => Promise<T>,
  opcoes: {
    /** Busca de novo sozinho a cada tantos milissegundos (ex.: ranking ao vivo). Só com a aba visível. */
    atualizarACada?: number;
  } = {},
) {
  const { data, error, isLoading, mutate } = useSWR<T>(chave, () => buscar(), {
    // Ao trocar um filtro, a lista anterior fica na tela até a nova chegar.
    keepPreviousData: true,
    refreshInterval: opcoes.atualizarACada ?? 0,
  });

  return {
    dados: data ?? null,
    erro: error ? (error instanceof Error ? error.message : "Falha na consulta.") : "",
    carregando: isLoading,
    recarregar: () => void mutate(),
  };
}

function nomeDaChave(chave: unknown) {
  return Array.isArray(chave) ? chave[0] : chave;
}

/**
 * Devolve uma função que descarta e busca de novo as consultas com esses nomes
 * (o primeiro item da chave). Use depois de salvar algo que outra tela mostra,
 * como editar a ficha e voltar para ela: `atualizar("aluno", "alunos")`.
 */
export function useAtualizarConsultas() {
  const { mutate } = useSWRConfig();
  return useCallback(
    (...nomes: string[]) =>
      mutate((chave) => nomes.includes(nomeDaChave(chave)), undefined, { revalidate: true }),
    [mutate],
  );
}
