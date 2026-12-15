/** Contratos do endpoint GET /relatorios/dashboard. */
export type SessaoResumo = {
  id: string;
  data: string;
  horaInicio: string;
  horaFim: string;
  status: string;
  oficina: { id: string; nome: string };
  turma: { id: string; nome: string } | null;
  _count: { presencas: number };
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
  totais: {
    criancasAtivas: number;
    criancasSemTurma: number;
    turmasAtivas: number;
    oficinasAtivas: number;
    professoresAtivos: number;
  };
  aulas: {
    sessoesHoje: number;
    chamadasPendentes: number;
    sessoesSemProfessorProximos30Dias: number;
  };
  pendencias: {
    justificativasPendentes: number;
    alertasNutricionaisAbertos: number;
    relatosComportamentoNovos: number;
  };
  frequenciaMes: {
    periodo: { de: string; ate: string };
    presentes: number;
    faltas: number;
    pendentes: number;
    taxaPresenca: number | null;
  };
  usuarios?: {
    ativosPorPerfil: { role: "ADMIN" | "COORDENADOR" | "PROFESSOR"; total: number }[];
    inativos: number;
  };
};
