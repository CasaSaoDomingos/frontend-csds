export type Oficina = {
  id: string;
  nome: string;
  slug: string;
  descricao: string | null;
  local: string | null;
  ativa: boolean;
};

export type ProfessorOficina = {
  id: string;
  nome: string;
  email?: string;
};

export type ContagemMatriculasOficina = {
  ATIVA?: number;
  PAUSADA?: number;
  ENCERRADA?: number;
  ativas?: number;
  pausadas?: number;
  encerradas?: number;
};

export type OficinaDetalhe = Oficina & {
  professores?: ProfessorOficina[];
  matriculasPorStatus?: ContagemMatriculasOficina;
  matriculas?: { status: "ATIVA" | "PAUSADA" | "ENCERRADA" }[];
  _count?: {
    matriculas?: number;
  };
};

export type NovaOficina = {
  nome: string;
  descricao?: string;
  local?: string;
};

export type AtualizarOficina = {
  nome?: string;
  descricao?: string | null;
  local?: string | null;
  ativa?: boolean;
};
