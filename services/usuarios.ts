
/** Consulta, cadastra, edita e desativa usuários pela API. */
import { api } from "@/services/api";
import type { Usuario } from "@/types/usuario";
export const listar = () => api<Usuario[]>("/usuarios");
export const salvar = (id: string | null, body: Record<string, unknown>) => api(id ? `/usuarios/${id}` : "/usuarios", {
    method: id ? "PUT" : "POST",
    body
});
export const desativar = (id: string) => api(`/usuarios/${id}`, { method: "DELETE" });
