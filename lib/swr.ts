import type { SWRConfiguration } from "swr";
import { api } from "@/services/api";


export async function swrFetcher<T>(url: string): Promise<T> {
  return api<T>(url);
}

export const swrConfigGlobal: SWRConfiguration = {
  fetcher: swrFetcher,
  // Evita chamadas duplicadas no mesmo intervalo (resolve o /auth/me 2x em dev)
  dedupingInterval: 5000,
  // Não refaz fetch toda vez que o usuário troca de aba do navegador sem necessidade
  revalidateOnFocus: false,
  // Evita loop de retentativas em erros de autenticação/permissão ou recurso inexistente
  shouldRetryOnError: (erro: unknown) => {
    const status = (erro as { status?: number })?.status;
    if (status === 401 || status === 403 || status === 404) return false;
    return true;
  },
  errorRetryCount: 2,
};