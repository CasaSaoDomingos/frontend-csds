"use client";

import useSWR from "swr";
import { chaveConsulta } from "@/lib/chavesConsulta";

/**
 * Adaptador compatível com as telas existentes.
 * Preserva dados/erro/carregando/recarregar, usando cache e deduplicação SWR.
 * 'buscar' deve ser função estável importada do serviço.
 * Passe chave explícita quando a consulta possuir parâmetros.
 */
export function useConsulta<T>(buscar: () => Promise<T>, chave?: string) {
  const { data, error, isLoading, mutate } = useSWR<T, Error>(
    chave ?? chaveConsulta(buscar),
    buscar,
  );

  return {
    dados: data ?? null,
    erro: error?.message ?? "",
    carregando: isLoading,
    recarregar: () => { void mutate(); },
  };
}
