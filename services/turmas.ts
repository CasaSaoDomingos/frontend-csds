import { api } from "@/services/api";
import type { Turma } from "@/types/turma";

/** Operações de turmas com nomes específicos. */
export const listarTurmas = () => api<Turma[]>("/turmas");
export const salvarTurma = (id: string | null, body: Record<string, unknown>) => api(
  id ? `/turmas/${id}` : "/turmas",
  { method: id ? "PUT" : "POST", body },
);
export const desativarTurma = (id: string) => api(`/turmas/${id}`, { method: "DELETE" });
