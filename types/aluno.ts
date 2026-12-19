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
    celular: string;
    email?: string | null;
    endereco?: string | null;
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
  providenciasTratamento?: string | null;
  restricaoMedicamentos?: string | null;
  usoMedicamentosControlados: boolean;
  medicamentoControlado?: string | null;
  medicamentoDosagem?: string | null;
  medicamentoHorario?: string | null;
  restricoesAlimentares: { id: string; nome: string }[];
  pessoasAutorizadasBuscar?: string | null;

  // Termo de imagem e contato de emergência (retornados para todos os perfis)
  autorizaUsoImagem: boolean;
  autorizaDeslocamento: boolean;
  emergenciaNome?: string | null;
  emergenciaParentesco?: string | null;
  emergenciaTelefones?: string | null;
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
  nomeSocialMae?: string | null;
  escolaridadeMae?: { id: string; nome: string; baixa?: boolean } | null;
  profissaoMae?: string | null;
  localTrabalhoMae?: string | null;
  nomePai?: string | null;
  nomeSocialPai?: string | null;
  escolaridadePai?: { id: string; nome: string; baixa?: boolean } | null;
  profissaoPai?: string | null;
  localTrabalhoPai?: string | null;
  responsavelNome?: string | null;
  nomeSocialResponsavel?: string | null;
  parentescoResponsavel?: string | null;
  resideCom?: string | null;
  totalPessoasCasa?: number | null;
  tipoMoradia?: { id: string; nome: string; precaria?: boolean } | null;
  rua?: string | null;
  numero?: string | null;
  cidade?: string | null;
  uf?: string | null;
  cep?: string | null;
  zonaRural?: boolean;
  telefoneFixo?: string | null;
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

/** Corpo da ficha enviado no cadastro e na edição (POST e PUT /criancas). */
export type FichaAlunoInput = Record<string, string | number | boolean | string[] | null>;

export type FiltrosAlunos = {
  q?: string;
  turmaId?: string;
  /** "true": só quem está sem turma. */
  semTurma?: string;
  ativo?: string;
  bairro?: string;
  recebeBolsaFamilia?: string;
  possuiDeficiencia?: string;
  page?: number;
  limit?: number;
};
/** Uma mudança de turma registrada pela coordenação (GET /criancas/:id/transferencias). */
export type TransferenciaTurma = {
  id: string;
  motivo: string | null;
  createdAt: string;
  deTurma: { id: string; nome: string } | null;
  paraTurma: { id: string; nome: string } | null;
  alteradoPor: { id: string; nome: string } | null;
};

export type TransferirTurmaInput = {
  turmaId: string;
  motivo?: string;
};
