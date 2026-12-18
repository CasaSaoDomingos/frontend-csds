export type Oficina = {
  id: string;
  nome: string;
  slug: string;
  descricao: string | null;
  local: string | null;
  /** Uma das categorias das parametrizações. */
  categoria: string | null;
  ativa: boolean;
};

export type ProfessorOficina = {
  id: string;
  nome: string;
  email?: string;
};

/** Quantidade de matrículas por status. Status sem matrícula não vem na resposta. */
export type ContagemMatriculasOficina = Partial<Record<"ATIVA" | "PAUSADA" | "ENCERRADA", number>>;

export type OficinaDetalhe = Oficina & {
  professores: ProfessorOficina[];
  matriculas: ContagemMatriculasOficina;
};

export type NovaOficina = {
  nome: string;
  descricao?: string;
  local?: string;
  categoria?: string;
};

export type AtualizarOficina = {
  nome?: string;
  descricao?: string | null;
  local?: string | null;
  categoria?: string | null;
  ativa?: boolean;
};
