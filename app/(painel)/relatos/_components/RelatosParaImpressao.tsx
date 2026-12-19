import type { Ref } from "react";
import { formatarData, formatarDataHora } from "@/lib/datas";
import type { Relato } from "@/types/relato";
import { rotuloStatus } from "./statusRelato";

type RelatosParaImpressaoProps = {
  ref: Ref<HTMLDivElement>;
  /** Todos os relatos dos filtros, não só a página que está na tela. */
  relatos: Relato[];
  /** Filtros usados, em texto (ex.: "Status: Novo · De 01/12/2026 até 19/12/2026"). */
  filtros: string;
};

/**
 * A lista de relatos em formato de documento, para o PDF. Fica escondida na tela e só é
 * impressa pelo botão "Exportar PDF" da página de relatos (lib/pdf.ts imprime só este elemento).
 */
export function RelatosParaImpressao({ ref, relatos, filtros }: RelatosParaImpressaoProps) {
  return (
    <div ref={ref} className="hidden text-texto [print-color-adjust:exact]">
      <header className="mb-6 border-b border-divisor pb-4">
        <h1 className="text-titulo-pagina">Relatos de comportamento</h1>
        <p className="text-corpo-sm text-texto-secundario">
          {filtros} · {relatos.length} {relatos.length === 1 ? "relato" : "relatos"} · Gerado em{" "}
          {formatarDataHora(new Date().toISOString())}
        </p>
      </header>

      {relatos.length === 0 ? (
        <p className="text-corpo">Nenhum relato encontrado para os filtros selecionados.</p>
      ) : (
        <ol className="space-y-4">
          {relatos.map((relato) => (
            <li key={relato.id} className="break-inside-avoid border-b border-divisor pb-4">
              <p className="text-titulo-cartao">
                {relato.crianca.nome} · {rotuloStatus(relato.status)}
              </p>
              <p className="text-corpo-sm text-texto-secundario">
                Aula de {formatarData(relato.sessao.data)} · Oficina {relato.sessao.oficina.nome}
                {relato.sessao.turma ? ` · Turma ${relato.sessao.turma.nome}` : ""} · Professor(a){" "}
                {relato.professor?.nome ?? relato.autor?.nome ?? "—"}
              </p>
              <p className="mt-2 whitespace-pre-wrap text-corpo">{relato.texto}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
