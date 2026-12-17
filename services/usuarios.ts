import { api } from "@/services/api";
import type { Usuario } from "@/types/usuario";

/** Operações de usuários com nomes explícitos para evitar colisões entre serviços. */
export const listarUsuarios = () => api<Usuario[]>("/usuarios");
export const salvarUsuario = (id: string | null, body: Record<string, unknown>) => api(
  id ? `/usuarios/${id}` : "/usuarios",
  { method: id ? "PUT" : "POST", body },
);
export const desativarUsuario = (id: string) => api(`/usuarios/${id}`, { method: "DELETE" });
