"use client";

import type { ReactNode } from "react";
import { SWRConfig } from "swr";
import { swrConfigGlobal } from "@/lib/swr";

type SwrProviderProps = {
  children: ReactNode;
};

/**
 * Provider único de SWR para compartilhamento de cache entre todas as rotas.
 */
export function SwrProvider({ children }: SwrProviderProps) {
  return <SWRConfig value={swrConfigGlobal}>{children}</SWRConfig>;
}