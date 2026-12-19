import type { ItemRanking } from "@/types/ranking";
import { Badge } from "@/components/ui/Badge";
import { Estrelas } from "@/components/ui/Estrelas";
import type { Movimento } from "./useMovimentosRanking";

const media = (valor: number) => valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function SinalMovimento({ movimento }: { movimento: Movimento }) {
  if (movimento.tipo === "entrou") return <Badge variante="info">Entrou</Badge>;
  const casas = `${movimento.casas} ${movimento.casas === 1 ? "posição" : "posições"}`;
  return movimento.tipo === "subiu" ? (
    <span title={`Subiu ${casas}`}>
      <Badge variante="sucesso">
        <span aria-hidden="true">▲ {movimento.casas}</span>
        <span className="sr-only">Subiu {casas}</span>
      </Badge>
    </span>
  ) : (
    <span title={`Desceu ${casas}`}>
      <Badge variante="perigo">
        <span aria-hidden="true">▼ {movimento.casas}</span>
        <span className="sr-only">Desceu {casas}</span>
      </Badge>
    </span>
  );
}

/**
 * Lista de uma turma. A posição vem da API, porque empates dividem o mesmo lugar.
 * `movimento` diz quem mudou de lugar desde a atualização anterior.
 */
export function ListaRanking({
  itens,
  movimento,
}: {
  itens: ItemRanking[];
  movimento?: (criancaId: string) => Movimento | undefined;
}) {
  const mostrarPresenca = itens.some((item) => item.taxaPresenca !== undefined);
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-corpo-sm">
        <thead className="border-b border-divisor bg-fundo font-bold uppercase tracking-wide text-texto-secundario">
          <tr>
            <th className="px-4 py-3">Posição</th>
            <th className="px-4 py-3">Aluno</th>
            <th className="px-4 py-3">Média</th>
            <th className="px-4 py-3">Avaliações</th>
            {mostrarPresenca && <th className="px-4 py-3">Presença</th>}
          </tr>
        </thead>
        <tbody>
          {itens.map((item) => (
            <tr key={item.criancaId} className="border-b border-divisor last:border-0">
              <td className="px-4 py-3 font-bold text-texto">{item.posicao}º</td>
              <td className="px-4 py-3 text-texto">
                <span className="flex flex-wrap items-center gap-2">
                  {item.nome}
                  {movimento?.(item.criancaId) && (
                    <span className="whitespace-nowrap print:hidden">
                      <SinalMovimento movimento={movimento(item.criancaId)!} />
                    </span>
                  )}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="flex items-center gap-2">
                  <Estrelas valor={item.media} />
                  <span className="font-bold text-texto">{media(item.media)}</span>
                </span>
              </td>
              <td className="px-4 py-3 text-texto">{item.avaliacoes}</td>
              {mostrarPresenca && (
                <td className="px-4 py-3 text-texto">
                  {item.taxaPresenca == null ? "—" : `${item.taxaPresenca.toLocaleString("pt-BR")}%`}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
