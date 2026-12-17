export type VinculoResponsavel = {
  id: string;
  parentesco: string;
  principal: boolean;
  contatoEmergencia: boolean;
  autorizadoBuscar: boolean;
  createdAt: string;
  responsavel: {
    id: string;
    nome: string;
    cpf?: string | null;
    telefone?: string | null;
    email?: string | null;
  };
};

export type VulnerabilidadeSocial = {
  pontuacao?: number;
  pontos?: number;
  nivel?: string;
  classificacao?: string;
  fatores?: string[];
  criterios?: string[];
  [chave: string]: unknown;
};

export type AlunoResumo = {
  id: string;
  nome: string;
  nomeSocial?: string | null;
  dataNascimento: string;
  idade: number;
  serie?: string | null;
  ativo: boolean;
  turmaId?: string | null;
  turma?: { id: string; nome: string } | null;
  createdAt: string;
  // Campos enviados apenas para COORDENADOR / ADMIN
  bairro?: string | null;
  recebeBolsaFamilia?: boolean;
  possuiDeficiencia?: boolean;
  dataIngresso?: string;
};

export type AlunoDetalhe = AlunoResumo & {
  // Saúde (retornado para todos os perfis)
  possuiDeficiencia: boolean;
  descricaoDeficiencia?: string | null;
  convenioMedico?: string | null;
  hipertensao: boolean;
  diabetes: boolean;
  asma: boolean;
  tratamentoMedico?: string | null;
  restricaoMedicamentos?: string | null;
  usoMedicamentosControlados: boolean;
  restricoesAlimentares: { id: string; nome: string }[];
  pessoasAutorizadasBuscar?: string | null;
  responsaveis: VinculoResponsavel[];

  // Campos extras (retornados apenas para COORDENADOR / ADMIN)
  dataDesligamento?: string | null;
  consentimentoLgpd?: boolean;
  consentimentoLgpdData?: string | null;
  cpf?: string | null;
  rg?: string | null;
  nacionalidade?: string | null;
  paisOrigem?: string | null;
  sexo?: string | null;
  corRaca?: string | null;
  municipioNascimento?: string | null;
  ufNascimento?: string | null;
  nomeMae?: string | null;
  escolaridadeMae?: { id: string; nome: string; baixa?: boolean } | null;
  profissaoMae?: string | null;
  nomePai?: string | null;
  escolaridadePai?: { id: string; nome: string; baixa?: boolean } | null;
  profissaoPai?: string | null;
  responsavelNome?: string | null;
  parentescoResponsavel?: string | null;
  totalPessoasCasa?: number | null;
  tipoMoradia?: { id: string; nome: string; precaria?: boolean } | null;
  rua?: string | null;
  cidade?: string | null;
  uf?: string | null;
  cep?: string | null;
  telefoneCelular?: string | null;
  escolaOrigem?: string | null;
  cidadeEscola?: string | null;
  anoConclusao?: number | null;
  precisaTransporteEscolar?: boolean;
  irmaosGemeos?: string | null;
  criadoPor?: { id: string; nome: string } | null;
  atualizadoPor?: { id: string; nome: string } | null;
  updatedAt?: string;
  vulnerabilidade?: VulnerabilidadeSocial;
};

export type HistoricoAluno = {
  id: string;
  tipo: string;
  descricao: string;
  dataEvento: string;
  automatico: boolean;
  createdAt: string;
  registradoPor?: { id: string; nome: string } | null;
};

export type MatriculaAluno = {
  id: string;
  status: string;
  inicioEm: string;
  encerradaEm?: string | null;
  createdAt: string;
  oficina: {
    id: string;
    nome: string;
    ativa: boolean;
  };
};

export type CriarAlunoInput = {
  nome: string;
  dataNascimento: string;
  nomeMae: string;
  bairro: string;
  cidade: string;
  turmaId?: string | null;
  consentimentoLgpd: boolean;
};

export type FiltrosAlunos = {
  q?: string;
  turmaId?: string;
  ativo?: string;
  bairro?: string;
  recebeBolsaFamilia?: string;
  possuiDeficiencia?: string;
  page?: number;
  limit?: number;
};