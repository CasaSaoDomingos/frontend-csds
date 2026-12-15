
/** Consulta e salva as opções configuráveis da ficha dos alunos. */
import { api } from "@/services/api";
import type { Dominios } from "@/types/dominio";
export const listarDominios = () => api<Dominios>("/dominios");
export const salvarDominio = (tipo: string, id: string | undefined, body: unknown) => api(`/dominios/${tipo}${id ? `/${id}` : ""}`, {
    method: id ? "PUT" : "POST",
    body
});
