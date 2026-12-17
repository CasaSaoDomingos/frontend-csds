export type StatusMatricula = "ATIVA" | "PAUSADA" | "ENCERRADA";

export type Matricula = {
  id: string;
  status: StatusMatricula;
  inicioEm: string;
  encerradaEm: string | null;
  createdAt: string;
  updatedAt: string;
  crianca: {
    id: string;
    nome: string;
    turmaId: string | null;
    ativo: boolean;
  };
  oficina: {
    id: string;
    nome: string;
    ativa: boolean;
  };
  alteradoPor?: {
    id: string;
    nome: string;
  } | null;
};

export type FiltrosMatricula = {
  criancaId?: string;
  oficinaId?: string;
  status?: StatusMatricula | "";
  page?: number;
  limit?: number;
};

export type ListaMatriculasPaginada = {
  data: Matricula[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type CriarMatriculaPayload = {
  criancaId: string;
  oficinaId: string;
};

export type AtualizarStatusMatriculaPayload = {
  status: StatusMatricula;
};

export type OpcaoAlunoMatricula = {
  id: string;
  nome: string;
};

export type OpcaoOficinaMatricula = {
  id: string;
  nome: string;
  ativa?: boolean;
};
