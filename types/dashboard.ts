
/** Define ou consulta os indicadores gerenciais por perfil. */
export type SessaoResumo = {
    id: string;
    data: string;
    horaInicio: string;
    horaFim: string;
    oficina: {
        nome: string;
    };
    turma?: {
        nome: string;
    } | null;
};
export type DashboardProfessor = {
    perfil: "PROFESSOR";
    hoje: string;
    sessoesHoje: SessaoResumo[];
    proximasSessoes: SessaoResumo[];
    chamadasPendentes: SessaoResumo[];
};
export type DashboardCoordenacao = {
    perfil: "ADMIN" | "COORDENADOR";
    hoje: string;
    totais: Record<string, number>;
    aulas: Record<string, number>;
    pendencias: Record<string, number>;
    frequenciaMes: {
        presentes: number;
        faltas: number;
        pendentes: number;
        taxaPresenca: number;
    };
    usuarios?: {
        ativosPorPerfil: {
            role: string;
            total: number;
        }[];
        inativos: number;
    };
};
