"use client";

import { SWRConfig } from "swr";
import { useSessao } from "@/contexts/SessaoContext";
import { api } from "@/services/api";
import type { ReactNode } from "react";

/**
 * Um único cache por sessão, compartilhado entre hooks/rotas.
 * A troca de usuário (incluindo sair) recria o cache e evita reuso de dados
 * administrativos entre identidades diferentes.
 */
export function ProvedorCache({ children }: { children: ReactNode }) {
  const { usuario } = useSessao();
  const identidade = usuario?.id ?? "publico";

  return (
    <SWRConfig
      key={String(identidade)}
      value={{
        provider: () => new Map(),
        fetcher: (caminho: string) => api(caminho),
        dedupingInterval: 2000,
        revalidateOnFocus: false,
        shouldRetryOnError: false,
      }}
    >
      {children}
    </SWRConfig>
  );
}
