
/** Define ou consulta os registros de auditoria e suas alterações. */
import { api } from "@/services/api";
import type { Auditoria } from "@/types/auditoria";
import type { Paginado } from "@/types/api";
export const listarAuditoria = (filtros: string) => api<Paginado<Auditoria>>(`/auditoria?${filtros}`);
