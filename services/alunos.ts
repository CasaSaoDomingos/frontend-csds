import { api } from "@/services/api";
import type { Paginado } from "@/types/api";
import type {
  AlunoDetalhe,
  AlunoResumo,
  CriarAlunoInput,
  FiltrosAlunos,
  HistoricoAluno,
  MatriculaAluno,
} from "@/types/aluno";

function montarQuery(params: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [chave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== "") {
      query.set(chave, String(valor));
    }
  }
  const qs = query.toString();
  return qs ? `?${qs}` : "";
}

export const listarAlunos = (filtros: FiltrosAlunos = {}) =>
  api<Paginado<AlunoResumo>>(
    `/criancas${montarQuery({
      q: filtros.q,
      turmaId: filtros.turmaId,
      ativo: filtros.ativo,
      bairro: filtros.bairro,
      recebeBolsaFamilia: filtros.recebeBolsaFamilia,
      possuiDeficiencia: filtros.possuiDeficiencia,
      page: filtros.page ?? 1,
      limit: filtros.limit ?? 10,
    })}`,
  );

export const buscarAluno = (id: string) => api<AlunoDetalhe>(`/criancas/${id}`);

export const criarAluno = async (body: CriarAlunoInput): Promise<AlunoDetalhe> => {
  const resposta = await api<
    AlunoDetalhe | { crianca: AlunoDetalhe } | { data: AlunoDetalhe }
  >("/criancas", { method: "POST", body });

  if ("crianca" in resposta) return resposta.crianca;
  if ("data" in resposta) return resposta.data;
  return resposta;
};

export const listarHistoricoAluno = (id: string, page = 1, limit = 50) =>
  api<Paginado<HistoricoAluno>>(
    `/criancas/${id}/historico${montarQuery({ page, limit })}`,
  );

export const listarMatriculasAluno = (criancaId: string, page = 1, limit = 50) =>
  api<Paginado<MatriculaAluno>>(
    `/matriculas${montarQuery({ criancaId, page, limit })}`,
  );