import { api } from "@/services/api";
import type { Paginado } from "@/types/api";
import type {
  AlunoDetalhe,
  AlunoResumo,
  FichaAlunoInput,
  FiltrosAlunos,
  HistoricoAluno,
  MatriculaAluno,
  TransferenciaTurma,
  TransferirTurmaInput,
} from "@/types/aluno";
import type {
  CriarHistoricoInput,
  RelatorioComportamentoAluno,
} from "@/types/historico";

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
      semTurma: filtros.semTurma,
      ativo: filtros.ativo,
      bairro: filtros.bairro,
      recebeBolsaFamilia: filtros.recebeBolsaFamilia,
      possuiDeficiencia: filtros.possuiDeficiencia,
      page: filtros.page ?? 1,
      limit: filtros.limit ?? 10,
    })}`,
  );

export const buscarAluno = (id: string) => api<AlunoDetalhe>(`/criancas/${id}`);

export const criarAluno = async (body: FichaAlunoInput): Promise<AlunoDetalhe> => {
  const resposta = await api<{ crianca: AlunoDetalhe }>("/criancas", {
    method: "POST",
    body,
  });
  return resposta.crianca;
};

export const atualizarAluno = async (
  id: string,
  body: FichaAlunoInput,
): Promise<AlunoDetalhe> => {
  const resposta = await api<{ crianca: AlunoDetalhe }>(`/criancas/${id}`, {
    method: "PUT",
    body,
  });
  return resposta.crianca;
};

export const listarHistoricoAluno = (id: string, page = 1, limit = 50) =>
  api<Paginado<HistoricoAluno>>(
    `/criancas/${id}/historico${montarQuery({ page, limit })}`,
  );

export const criarHistoricoAluno = (id: string, body: CriarHistoricoInput) =>
  api<{ message: string; registro: HistoricoAluno }>(
    `/criancas/${id}/historico`,
    {
      method: "POST",
      body,
    },
  );

export const buscarRelatorioComportamentoAluno = (id: string) =>
  api<RelatorioComportamentoAluno>(`/relatorios/criancas/${id}`);

export const listarMatriculasAluno = (criancaId: string, page = 1, limit = 50) =>
  api<Paginado<MatriculaAluno>>(
    `/matriculas${montarQuery({ criancaId, page, limit })}`,
  );

export const listarTransferenciasAluno = (id: string) =>
  api<TransferenciaTurma[]>(`/criancas/${id}/transferencias`);

/** Muda a criança de turma. A API guarda a transferência e registra na auditoria. */
export const transferirAluno = (id: string, body: TransferirTurmaInput) =>
  api<{ message: string; transferencia: TransferenciaTurma }>(`/criancas/${id}/transferencias`, {
    method: "POST",
    body,
  });

/** Desliga a criança do projeto: ela fica inativa (o histórico é mantido). */
export const desativarAluno = (id: string) =>
  api<{ message: string }>(`/criancas/${id}`, { method: "DELETE" });

/** Traz de volta uma criança desligada. */
export const reativarAluno = (id: string) =>
  api<{ crianca: AlunoDetalhe }>(`/criancas/${id}`, { method: "PUT", body: { ativo: true } });
