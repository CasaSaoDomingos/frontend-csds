import { api } from "@/services/api";
import type {
  AgendarAulasPayload,
  CancelarSessaoPayload,
  CriarDiaNaoLetivoPayload,
  CriarOuEditarHorarioPayload,
  DiaNaoLetivo,
  EditarSessaoPayload,
  GerarSessoesPayload,
  HorarioAula,
  OpcaoSimples,
  ProfessorResumo,
  RemarcarSessaoPayload,
  ResultadoAgendamento,
  ResultadoGerarSessoes,
  SessaoAula,
} from "@/types/calendario";

type ListaOuPaginado<T> = T[] | { data?: T[] };

function extrairLista<T>(resposta: ListaOuPaginado<T>): T[] {
  if (Array.isArray(resposta)) return resposta;
  return Array.isArray(resposta.data) ? resposta.data : [];
}

export async function listarSessoes(filtros: {
  de: string;
  ate: string;
  turmaId?: string;
  oficinaId?: string;
}): Promise<SessaoAula[]> {
  const params = new URLSearchParams();
  params.set("de", filtros.de);
  params.set("ate", filtros.ate);
  if (filtros.turmaId) params.set("turmaId", filtros.turmaId);
  if (filtros.oficinaId) params.set("oficinaId", filtros.oficinaId);

  const resposta = await api<ListaOuPaginado<SessaoAula>>(
    `/sessoes?${params.toString()}`,
  );
  return extrairLista(resposta);
}

export function gerarSessoes(body: GerarSessoesPayload) {
  return api<ResultadoGerarSessoes>("/sessoes/gerar", {
    method: "POST",
    body,
  });
}

export function remarcarSessao(id: string, body: RemarcarSessaoPayload) {
  return api<{ message?: string; sessao?: SessaoAula }>(
    `/sessoes/${id}/remarcacao`,
    {
      method: "POST",
      body,
    },
  );
}

export function cancelarSessao(id: string, body: CancelarSessaoPayload) {
  return api<{ message?: string; sessao?: SessaoAula }>(
    `/sessoes/${id}/cancelamento`,
    {
      method: "POST",
      body,
    },
  );
}

/**
 * Muda a observação, a turma ou a oficina da aula. Trocar turma ou oficina é recusado
 * quando a aula já tem presença registrada.
 */
export function editarSessao(id: string, body: EditarSessaoPayload) {
  return api<{ message?: string; sessao?: SessaoAula }>(`/sessoes/${id}`, { method: "PUT", body });
}

/** Apaga uma aula criada por engano. A API recusa (409) se ela já tem lista de chamada. */
export function excluirSessao(id: string) {
  return api<{ message?: string }>(`/sessoes/${id}`, { method: "DELETE" });
}

export async function listarHorarios(): Promise<HorarioAula[]> {
  const resposta = await api<ListaOuPaginado<HorarioAula>>("/horarios");
  return extrairLista(resposta);
}

/** Horários ativos em que o professor está escalado: é o que liga o professor às oficinas. */
export async function listarHorariosDoProfessor(professorId: string): Promise<HorarioAula[]> {
  const params = new URLSearchParams({ professorId, ativo: "true" });
  const resposta = await api<ListaOuPaginado<HorarioAula>>(`/horarios?${params}`);
  return extrairLista(resposta);
}

export function salvarHorario(
  id: string | null,
  body: CriarOuEditarHorarioPayload,
) {
  return api<{ message?: string; horario?: HorarioAula }>(
    id ? `/horarios/${id}` : "/horarios",
    {
      method: id ? "PUT" : "POST",
      body,
    },
  );
}

/** Agenda a oficina nos dias da semana escolhidos, dentro do período, e já cria as aulas. */
export function agendarAulas(body: AgendarAulasPayload) {
  return api<ResultadoAgendamento>("/horarios/agendamento", { method: "POST", body });
}

/** Troca os professores só desta aula (substituição); a grade continua igual. */
export function trocarProfessoresSessao(id: string, professorIds: string[]) {
  return api(`/sessoes/${id}/professores`, { method: "PUT", body: { professorIds } });
}

/**
 * Troca os professores do horário (PUT /horarios/:id ignora professorIds).
 * A API também atualiza as aulas futuras ainda agendadas desse horário.
 */
export function trocarProfessoresHorario(id: string, professorIds: string[]) {
  return api(`/horarios/${id}/professores`, { method: "PUT", body: { professorIds } });
}

export function desativarHorario(id: string) {
  return api(`/horarios/${id}`, { method: "DELETE" });
}

export async function listarProfessores(): Promise<ProfessorResumo[]> {
  const resposta = await api<ListaOuPaginado<ProfessorResumo>>(
    "/usuarios/professores",
  );
  return extrairLista(resposta);
}

export async function listarDiasNaoLetivos(): Promise<DiaNaoLetivo[]> {
  const resposta =
    await api<ListaOuPaginado<DiaNaoLetivo>>("/dias-nao-letivos");
  return extrairLista(resposta);
}

export function criarDiaNaoLetivo(body: CriarDiaNaoLetivoPayload) {
  return api<{ message?: string; diaNaoLetivo?: DiaNaoLetivo }>(
    "/dias-nao-letivos",
    {
      method: "POST",
      body,
    },
  );
}

export function removerDiaNaoLetivo(id: string) {
  return api(`/dias-nao-letivos/${id}`, { method: "DELETE" });
}

export async function listarTurmasCalendario(): Promise<OpcaoSimples[]> {
  const resposta = await api<ListaOuPaginado<OpcaoSimples>>("/turmas");
  return extrairLista(resposta);
}

export async function listarOficinasCalendario(): Promise<OpcaoSimples[]> {
  const resposta = await api<ListaOuPaginado<OpcaoSimples>>(
    "/oficinas?ativa=true&limit=200",
  );
  return extrairLista(resposta);
}
