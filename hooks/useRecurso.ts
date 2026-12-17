"use client";

import useSWR from "swr";
import { api } from "@/services/api";

/** Hook genérico: uma URL = uma chave compartilhada no cache SWR. */
export function useRecurso<T>(caminho: string | null) {
  const { data, error, isLoading, isValidating, mutate } = useSWR<T, Error>(
    caminho,
    (url: string) => api<T>(url),
  );
  return {
    dados: data ?? null,
    erro: error?.message ?? "",
    carregando: isLoading,
    atualizando: isValidating,
    recarregar: () => { void mutate(); },
  };
}
