import { api } from "@/services/api";
import type {
  AtualizarStatusMatriculaPayload,
  CriarMatriculaPayload,
  FiltrosMatricula,
  ListaMatriculasPaginada,
  Matricula,
  OpcaoAlunoMatricula,
  OpcaoOficinaMatricula,
} from "@/types/matricula";

type RespostaPaginadaBruta<T> = {
  data?: T[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };
};

export async function listarMatriculas(
  filtros: FiltrosMatricula = {},
): Promise<ListaMatriculasPaginada> {
  const params = new URLSearchParams();
  if (filtros.criancaId) params.set("criancaId", filtros.criancaId);
  if (filtros.oficinaId) params.set("oficinaId", filtros.oficinaId);
  if (filtros.status) params.set("status", filtros.status);
  if (filtros.page) params.set("page", String(filtros.page));
  if (filtros.limit) params.set("limit", String(filtros.limit));

  const query = params.toString();
  const resposta = await api<RespostaPaginadaBruta<Matricula>>(
    `/matriculas${query ? `?${query}` : ""}`,
  );

  const data = Array.isArray(resposta.data) ? resposta.data : [];
  const total = resposta.total ?? resposta.meta?.total ?? data.length;
  const page = resposta.page ?? resposta.meta?.page ?? filtros.page ?? 1;
  const limit = resposta.limit ?? resposta.meta?.limit ?? filtros.limit ?? 10;
  const totalPages =
    resposta.totalPages ??
    resposta.meta?.totalPages ??
    Math.max(1, Math.ceil(total / limit));

  return { data, total, page, limit, totalPages };
}

export function criarMatricula(body: CriarMatriculaPayload) {
  return api<{ message: string; matricula: Matricula }>("/matriculas", {
    method: "POST",
    body,
  });
}

export function atualizarStatusMatricula(
  id: string,
  body: AtualizarStatusMatriculaPayload,
) {
  return api<{ message: string; matricula: Matricula }>(`/matriculas/${id}`, {
    method: "PUT",
    body,
  });
}

export async function listarAlunosAtivosParaMatricula(): Promise<
  OpcaoAlunoMatricula[]
> {
  const resposta = await api<
    OpcaoAlunoMatricula[] | RespostaPaginadaBruta<OpcaoAlunoMatricula>
  >("/criancas?ativo=true&limit=200");

  if (Array.isArray(resposta)) return resposta;
  return Array.isArray(resposta.data) ? resposta.data : [];
}

export async function listarOficinasAtivasParaMatricula(): Promise<
  OpcaoOficinaMatricula[]
> {
  const resposta = await api<
    OpcaoOficinaMatricula[] | RespostaPaginadaBruta<OpcaoOficinaMatricula>
  >("/oficinas?ativa=true&limit=200");

  const lista = Array.isArray(resposta)
    ? resposta
    : Array.isArray(resposta.data)
      ? resposta.data
      : [];

  return lista.filter((oficina) => oficina.ativa !== false);
}
