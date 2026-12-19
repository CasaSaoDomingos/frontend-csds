import { nomeDiaSemana } from "@/constants/diasSemana";
import { OPCOES_SEXO } from "@/constants/ficha";
import { ROTULO_PARENTESCO } from "@/constants/responsaveis";
import { formatarData, formatarDataHora } from "@/lib/datas";
import { formatarTelefone } from "@/lib/telefone";
import type { Alteracao } from "@/types/auditoria";

/**
 * Traduz a auditoria para quem usa o sistema: nome do campo em português, "Sim"/"Não" no lugar
 * de true/false, datas no formato do Brasil e o nome do aluno, da turma ou da oficina no lugar
 * do código (os nomes vêm da API, em `nomes`).
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ROTULOS: Record<string, string> = {
  // Comuns
  nome: "Nome",
  ativo: "Ativo",
  ativa: "Ativa",
  status: "Situação",
  descricao: "Descrição",
  observacao: "Observação",
  data: "Data",
  motivo: "Motivo",
  email: "E-mail",
  telefone: "Telefone",
  role: "Perfil",
  // Vínculos
  turmaId: "Turma",
  oficinaId: "Oficina",
  criancaId: "Aluno",
  professorId: "Professor",
  professorIds: "Professores",
  responsavelId: "Responsável",
  sessaoId: "Aula",
  // Oficina, horário e aula
  local: "Local",
  categoria: "Categoria",
  diaSemana: "Dia da semana",
  horaInicio: "Início",
  horaFim: "Fim",
  vigenteDe: "Vale a partir de",
  vigenteAte: "Vale até",
  inicioEm: "Início da matrícula",
  encerradaEm: "Encerrada em",
  justificativaAlteracao: "Justificativa",
  dataOriginal: "Data original",
  comportamento: "Estrelas",
  nota: "Nota",
  // Ficha do aluno
  dataNascimento: "Data de nascimento",
  dataIngresso: "Data de ingresso",
  dataDesligamento: "Data de desligamento",
  consentimentoLgpd: "Consentimento de uso dos dados",
  consentimentoLgpdData: "Data do consentimento",
  nacionalidade: "Nacionalidade",
  paisOrigem: "País de origem",
  sexo: "Sexo",
  municipioNascimento: "Cidade de nascimento",
  ufNascimento: "UF de nascimento",
  recebeBolsaFamilia: "Recebe Bolsa Família",
  nomeMae: "Nome da mãe",
  nomeSocialMae: "Nome social da mãe",
  escolaridadeMaeId: "Escolaridade da mãe",
  profissaoMae: "Profissão da mãe",
  localTrabalhoMae: "Local de trabalho da mãe",
  nomePai: "Nome do pai",
  nomeSocialPai: "Nome social do pai",
  escolaridadePaiId: "Escolaridade do pai",
  profissaoPai: "Profissão do pai",
  localTrabalhoPai: "Local de trabalho do pai",
  responsavelNome: "Nome do responsável",
  nomeSocialResponsavel: "Nome social do responsável",
  parentescoResponsavel: "Parentesco do responsável",
  resideCom: "Mora com",
  totalPessoasCasa: "Pessoas na casa",
  tipoMoradiaId: "Tipo de moradia",
  rua: "Rua",
  numero: "Número",
  bairro: "Bairro",
  cidade: "Cidade",
  uf: "UF",
  cep: "CEP",
  zonaRural: "Zona rural",
  telefoneFixo: "Telefone fixo",
  telefoneCelular: "Celular",
  escolaOrigem: "Escola",
  cidadeEscola: "Cidade da escola",
  serie: "Série",
  anoConclusao: "Ano de conclusão",
  precisaTransporteEscolar: "Precisa de transporte escolar",
  pessoasAutorizadasBuscar: "Pessoas autorizadas a buscar",
  irmaosGemeos: "Irmãos gêmeos",
  autorizaUsoImagem: "Autoriza uso de imagem",
  autorizaDeslocamento: "Autoriza deslocamento",
  emergenciaNome: "Contato de emergência",
  emergenciaParentesco: "Parentesco do contato de emergência",
  emergenciaTelefones: "Telefones de emergência",
  restricoesAlimentares: "Restrições alimentares",
  // Responsável e vínculo
  celular: "Celular",
  endereco: "Endereço",
  parentesco: "Parentesco",
  principal: "Responsável principal",
  contatoEmergencia: "Contato de emergência",
  autorizadoBuscar: "Pode buscar o aluno",
  // Nutrição
  resolvido: "Resolvido",
  orientacoes: "Orientações",
  restricoes: "Restrições",
  tipo: "Tipo",
  valorInicial: "Valor inicial",
  valorAlvo: "Meta",
  prazo: "Prazo",
  situacao: "Situação",
  // Domínios
  ordem: "Ordem",
  baixa: "Conta como baixa escolaridade",
  precaria: "Conta como moradia precária",
  // Parametrizações
  anoLetivoInicio: "Início do ano letivo",
  anoLetivoFim: "Fim do ano letivo",
  limiteFaltasPercentual: "Limite de faltas",
  categoriasOficina: "Categorias de oficina",
  idadeMinimaMatricula: "Idade mínima",
  idadeMaximaMatricula: "Idade máxima",
  maxOficinasPorCrianca: "Máximo de oficinas por aluno",
  // Ficha: dados sensíveis (a auditoria só registra que mudaram)
  cpf: "CPF",
  rg: "RG",
  corRaca: "Cor/raça",
  possuiDeficiencia: "Possui deficiência",
  descricaoDeficiencia: "Descrição da deficiência",
  convenioMedico: "Convênio médico",
  hipertensao: "Hipertensão",
  diabetes: "Diabetes",
  asma: "Asma",
  tratamentoMedico: "Tratamento médico",
  providenciasTratamento: "Providências do tratamento",
  restricaoMedicamentos: "Restrição a medicamentos",
  usoMedicamentosControlados: "Usa medicamento controlado",
  medicamentoControlado: "Medicamento controlado",
  medicamentoDosagem: "Dosagem do medicamento",
  medicamentoHorario: "Horário do medicamento",
  // Medições e relatos
  pesoKg: "Peso (kg)",
  alturaM: "Altura (m)",
  texto: "Texto",
  observacaoCoordenacao: "Observação da coordenação",
  // Quem fez e quando
  criadoPorId: "Cadastrado por",
  criadaPorId: "Criada por",
  atualizadoPorId: "Alterado por",
  alteradaPorId: "Alterada por",
  alteradaEm: "Alterada em",
  registradoPorId: "Registrado por",
  registradaPorId: "Registrada por",
  registradaEm: "Registrada em",
  avaliadaPorId: "Avaliada por",
  avaliadaEm: "Avaliada em",
  lidoPorId: "Lido por",
  lidoEm: "Lido em",
  contatoPorId: "Contato feito por",
  contatoEm: "Contato em",
  resolvidoPorId: "Resolvido por",
  resolvidoEm: "Resolvido em",
  encerradoPorId: "Encerrado por",
  encerradoEm: "Encerrado em",
  encerradaPorId: "Encerrada por",
  ultimoLoginEm: "Último acesso",
  // Outros
  horaInicioOriginal: "Início original",
  horaFimOriginal: "Fim original",
  horarioRecorrenteId: "Horário",
  presencaId: "Presença",
  slug: "Endereço na página pública",
};

const VALORES: Record<string, string> = {
  ATIVA: "Ativa",
  PAUSADA: "Pausada",
  ENCERRADA: "Encerrada",
  PENDENTE: "Pendente",
  APROVADA: "Aprovada",
  REJEITADA: "Rejeitada",
  AGENDADA: "Agendada",
  REALIZADA: "Realizada",
  CANCELADA: "Cancelada",
  PRESENTE: "Presente",
  FALTOU: "Faltou",
  NOVO: "Novo",
  LIDO: "Lido",
  CONTATO_REALIZADO: "Contato realizado",
  ADMIN: "Administrador",
  COORDENADOR: "Coordenação",
  PROFESSOR: "Professor",
  PESO: "Peso",
  IMC: "IMC",
  EM_ANDAMENTO: "Em andamento",
  ATINGIDA: "Atingida",
  NAO_ATINGIDA: "Não atingida",
  MENSAL: "Mensal",
  ANUAL: "Anual",
  ...ROTULO_PARENTESCO,
};

const SEXO = Object.fromEntries(OPCOES_SEXO.map((opcao) => [opcao.valor, opcao.rotulo]));
const CAMPOS_TELEFONE = new Set(["telefone", "telefoneFixo", "telefoneCelular", "celular"]);

/** "nomeSocialMae" → "Nome social mae": só para um campo que ainda não está na lista acima. */
function separarPalavras(campo: string) {
  const texto = campo.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** Nome do campo. Na chamada, a chave é o próprio aluno (e "<aluno>.comportamento" as estrelas). */
export function rotuloDoCampo(campo: string, nomes: Record<string, string>) {
  const [base, detalhe] = campo.split(".");
  if (UUID.test(base)) {
    const nome = nomes[base] ?? "Aluno";
    return detalhe === "comportamento" ? `Estrelas de ${nome}` : nome;
  }
  return ROTULOS[campo] ?? separarPalavras(campo);
}

function formatarValor(campo: string, valor: unknown, nomes: Record<string, string>): string {
  if (valor === null || valor === undefined || valor === "") {
    return campo.endsWith(".comportamento") || campo === "comportamento" ? "sem estrelas" : "em branco";
  }
  if (typeof valor === "boolean") return valor ? "Sim" : "Não";
  if (typeof valor === "number") {
    if (campo === "diaSemana") return nomeDiaSemana(valor);
    if (campo.endsWith("comportamento")) return `${valor} ${valor === 1 ? "estrela" : "estrelas"}`;
    if (campo === "limiteFaltasPercentual") return `${valor}%`;
    return valor.toLocaleString("pt-BR");
  }
  if (typeof valor !== "string") return String(valor);

  // Códigos de aluno, turma, oficina, professor...: o nome que a API mandou.
  const partes = valor.split(",").map((parte) => parte.trim());
  if (partes.every((parte) => UUID.test(parte))) {
    return partes.map((parte) => nomes[parte] ?? "não identificado").join(", ");
  }
  if (/^\d{4}-\d{2}-\d{2}T00:00:00(\.000)?Z$/.test(valor) || /^\d{4}-\d{2}-\d{2}$/.test(valor)) {
    return formatarData(valor.length === 10 ? `${valor}T00:00:00.000Z` : valor);
  }
  if (/^\d{4}-\d{2}-\d{2}T/.test(valor)) return formatarDataHora(valor);
  if (campo === "sexo" && SEXO[valor]) return SEXO[valor];
  if (CAMPOS_TELEFONE.has(campo)) return formatarTelefone(valor) || valor;
  if (VALORES[valor]) return VALORES[valor];
  if (campo === "limiteFaltasPercentual") return `${valor}%`;
  return valor;
}

export type LinhaAlteracao = { chave: string; campo: string; texto: string };

/** Uma linha por campo: "Situação: Pausada → Ativa". Dado protegido não mostra o valor. */
export function alteracoesLegiveis(
  alteracoes: Record<string, Alteracao> | null,
  nomes: Record<string, string>,
): LinhaAlteracao[] {
  if (!alteracoes) return [];
  return Object.entries(alteracoes).map(([campo, alteracao]) => ({
    chave: campo,
    campo: rotuloDoCampo(campo, nomes),
    texto: alteracao.sensivel
      ? "alterado (dado protegido: o valor não fica guardado)"
      : `${formatarValor(campo, alteracao.de, nomes)} → ${formatarValor(campo, alteracao.para, nomes)}`,
  }));
}

const UUID_NO_TEXTO = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;
const minusculo = (valor: string) => (VALORES[valor] ?? valor).toLocaleLowerCase("pt-BR");
const decimal = (inteiro: string, fracao: string) => `${inteiro},${fracao}`;

/**
 * Descrições gravadas antes desta versão traziam códigos ("histórico da criança 7051b706-..."),
 * datas no formato do banco e valores em maiúsculas. Aqui viram nomes e palavras comuns; as
 * descrições novas já chegam legíveis e passam sem mudança.
 */
export function descricaoLegivel(descricao: string, nomes: Record<string, string>): string {
  return descricao
    .replace(
      "Um refresh token já usado foi reapresentado. As sessões deste login foram encerradas.",
      "Um acesso antigo deste login foi usado de novo. Por segurança, as sessões abertas foram encerradas.",
    )
    .replace("a justificativa voltou para PENDENTE", "a justificativa voltou a aguardar a avaliação da coordenação")
    .replace(/encerrada como ([A-Z_]+)/, (_, situacao: string) => `encerrada como ${minusculo(situacao)}`)
    .replace(/vinculado \(([A-Z_]+)(, principal)?\)/, (_, parentesco: string, principal?: string) =>
      `vinculado (${minusculo(parentesco)}${principal ? ", contato principal" : ""})`)
    .replace(/\((ADMIN|COORDENADOR|PROFESSOR)\)/, (_, perfil: string) => `(${minusculo(perfil)})`)
    .replace(/Horário semanal: dia (\d)/, (_, dia: string) => `Horário semanal: ${nomeDiaSemana(Number(dia)).toLocaleLowerCase("pt-BR")}`)
    .replace(/IMC caiu de (\d+)\.(\d+) para (\d+)\.(\d+)/, (_, a: string, b: string, c: string, d: string) =>
      `IMC caiu de ${decimal(a, b)} para ${decimal(c, d)}`)
    .replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3/$2/$1")
    // "Sessão" era o nome interno da aula. As sessões de login ("sessões abertas") não mudam.
    .replace(/sessão\(ões\) gerada\(s\)/, "aula(s) gerada(s)")
    .replace(/sessão\(ões\) futura\(s\)/, "aula(s) futura(s)")
    .replace(/^Sessão avulsa/, "Aula avulsa")
    .replace(/^Sessão de /, "Aula de ")
    .replace(/Sessões (futuras )?removidas/, (_, futuras?: string) => `Aulas ${futuras ?? ""}removidas`)
    .replace(" na sessão ", " na aula ")
    .replace("professores da sessão", "professores da aula")
    .replace(/\(presença ([0-9a-f-]{36})\)/i, "($1)")
    .replace(UUID_NO_TEXTO, (id) => nomes[id.toLowerCase()] ?? "registro removido");
}
