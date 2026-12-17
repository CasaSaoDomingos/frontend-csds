
/** Define ou consulta os indicadores gerenciais por perfil. */
import { api } from "@/services/api";
import type { DashboardProfessor, DashboardCoordenacao } from "@/types/dashboard";
export const buscarDashboard = () => api<DashboardProfessor | DashboardCoordenacao>("/relatorios/dashboard");
