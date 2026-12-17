export type CriarHistoricoInput = {
  tipo: string;
  descricao: string;
  dataEvento: string;
};

export type MediaEstrelasResumo = {
  media: number | null;
  avaliacoes: number;
};

export type UltimaChamadaResumo = {
  sessaoId: string;
  data: string;
  horaInicio: string;
  oficina: { id: string; nome: string };
  status: string;
  comportamento: number | null;
  faltaJustificada: boolean;
};

export type RelatoRecenteResumo = {
  id: string;
  texto: string;
  status: string;
  observacaoCoordenacao?: string | null;
  contatoEm?: string | null;
  createdAt: string;
  professor: { id: string; nome: string };
  sessao: {
    id: string;
    data: string;
    oficina: { id: string; nome: string };
  };
};

export type RelatorioComportamentoAluno = {
  comportamento: {
    mes: MediaEstrelasResumo;
    ano: MediaEstrelasResumo;
  };
  ultimasChamadas: UltimaChamadaResumo[];
  relatoriosComportamento: RelatoRecenteResumo[];
};
