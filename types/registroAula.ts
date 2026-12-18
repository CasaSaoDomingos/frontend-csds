/** Nota (0 a 10) e/ou observação de uma criança numa aula, registrada pelo professor. */
export type RegistroAula = {
  id: string;
  data: string;
  nota: number | null;
  observacao: string | null;
  sessaoId: string | null;
  createdAt: string;
  updatedAt: string;
  crianca: { id: string; nome: string };
  oficina: { id: string; nome: string };
  professor: { id: string; nome: string } | null;
};

export type FiltrosRegistrosAula = {
  sessaoId?: string;
  criancaId?: string;
  de?: string;
  ate?: string;
  pagina?: number;
  limite?: number;
};

export type DadosRegistroAula = {
  nota: number | null;
  observacao: string | null;
};
