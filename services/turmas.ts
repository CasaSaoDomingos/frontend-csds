
/** Define ou gerencia os dados das turmas. */
import { api } from "@/services/api";
import type { Turma } from "@/types/turma";
export const listar = () => api<Turma[]>("/turmas");
export const salvar = (id: string | null, body: Record<string, unknown>) => api(id ? `/turmas/${id}` : "/turmas", {
    method: id ? "PUT" : "POST",
    body
});
export const desativar = (id: string) => api(`/turmas/${id}`, { method: "DELETE" });
