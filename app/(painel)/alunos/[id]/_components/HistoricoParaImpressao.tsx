import type { Ref } from "react";
import { formatarData, formatarDataHora } from "@/lib/datas";
import type { HistoricoAluno } from "@/types/aluno";
import type { MediaEstrelasResumo, RelatorioComportamentoAluno } from "@/types/historico";

export type DadosAlunoImpressao = {
  nome: string;
  idade?: number | null;
  turma?: string | null;
};

type HistoricoParaImpressaoProps = {
  ref: Ref<HTMLDivElement>;
  aluno: DadosAlunoImpressao;
  /** Todos os registros, não só a página que está na tela. */
  eventos: HistoricoAluno[];
  /** Resumo de comportamento (só a coordenação recebe). */
  comportamento?: RelatorioComportamentoAluno | null;
};

function textoMedia({ media, avaliacoes }: MediaEstrelasResumo) {
  if (media === null || avaliacoes === 0) return "sem avaliações";
  const valor = media.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  return `${valor} de 5 (${avaliacoes} ${avaliacoes === 1 ? "avaliação" : "avaliações"})`;
}

/**
 * O histórico em formato de documento, para o PDF. Fica escondido na tela e só é impresso
 * pelo botão "Imprimir histórico" (lib/pdf.ts imprime só este elemento).
 */
export function HistoricoParaImpressao({ ref, aluno, eventos, comportamento }: HistoricoParaImpressaoProps) {
  return (
    <div ref={ref} className="hidden text-texto [print-color-adjust:exact]">
      <header className="mb-6 border-b border-divisor pb-4">
        <h1 className="text-titulo-pagina">Histórico do aluno</h1>
        <p className="mt-1 text-titulo-cartao">{aluno.nome}</p>
        <p className="text-corpo-sm text-texto-secundario">
          {[aluno.idade != null ? `${aluno.idade} anos` : null, `Turma: ${aluno.turma ?? "sem turma"}`]
            .filter(Boolean)
            .join(" · ")}{" "}
          · Gerado em {formatarDataHora(new Date().toISOString())}
        </p>
      </header>

      {comportamento && (
        <section className="mb-6 break-inside-avoid">
          <h2 className="mb-2 text-titulo-cartao">Comportamento</h2>
          <p className="text-corpo">Média no mês: {textoMedia(comportamento.comportamento.mes)}</p>
          <p className="text-corpo">Média no ano: {textoMedia(comportamento.comportamento.ano)}</p>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-titulo-cartao">
          Linha do tempo ({eventos.length} {eventos.length === 1 ? "registro" : "registros"})
        </h2>
        {eventos.length === 0 ? (
          <p className="text-corpo">Nenhum evento registrado.</p>
        ) : (
          <table className="w-full border-collapse text-left text-corpo-sm">
            <thead>
              <tr className="border-b border-divisor">
                <th className="py-2 pr-3 font-bold">Data</th>
                <th className="py-2 pr-3 font-bold">Tipo</th>
                <th className="py-2 pr-3 font-bold">Descrição</th>
                <th className="py-2 font-bold">Registrado por</th>
              </tr>
            </thead>
            <tbody>
              {eventos.map((evento) => (
                <tr key={evento.id} className="break-inside-avoid border-b border-divisor align-top">
                  <td className="py-2 pr-3 whitespace-nowrap">{formatarData(evento.dataEvento)}</td>
                  <td className="py-2 pr-3">
                    {evento.tipo}
                    {evento.automatico && " (automático)"}
                  </td>
                  <td className="py-2 pr-3 whitespace-pre-line">{evento.descricao}</td>
                  <td className="py-2">{evento.registradoPor?.nome ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
