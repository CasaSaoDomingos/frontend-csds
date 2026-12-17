export type StatusRelato = "NOVO" | "LIDO" | "CONTATO_REALIZADO";

export type ContatoResponsavel = {
  id?: string;
  nome?: string;
  parentesco?: string | null;
  telefone?: string | null;
  celular?: string | null;
  whatsapp?: string | null;
};

export type Relato = {
  id: string;
  texto: string;
  status: StatusRelato;
  criadoEm?: string;
  createdAt?: string;
  lidoEm?: string | null;
  contatoRealizadoEm?: string | null;
  observacaoContato?: string | null;
  observacao?: string | null;
  crianca: {
    id: string;
    nome: string;
  };
  sessao: {
    id: string;
    data: string;
    horaInicio?: string;
    horaFim?: string;
    oficina: {
      id: string;
      nome: string;
    };
    turma?: {
      id: string;
      nome: string;
    };
  };
  professor?: {
    id: string;
    nome: string;
  } | null;
  autor?: {
    id: string;
    nome: string;
  } | null;
  lidoPor?: {
    id: string;
    nome: string;
  } | null;
  contatoRegistradoPor?: {
    id: string;
    nome: string;
  } | null;
  contatosResponsaveis?: ContatoResponsavel[];
};

export type ListaRelatosResponse = {
  dados: Relato[];
  total: number;
  pagina: number;
  limite: number;
  totalPaginas: number;
};

export type FiltrosRelatos = {
  status?: StatusRelato | "";
  de?: string;
  ate?: string;
  pagina?: number;
  limite?: number;
};

export type NovoRelatoPayload = {
  criancaId: string;
  sessaoId: string;
  texto: string;
};
