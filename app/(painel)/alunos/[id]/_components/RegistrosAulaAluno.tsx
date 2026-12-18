"use client";

import { useCallback, useState } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { formatarData } from "@/lib/datas";
import { formatarNumero } from "@/lib/numeros";
import { listarRegistrosAula } from "@/services/registrosAula";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Paginacao } from "@/components/ui/Paginacao";

const LIMITE = 5;

/** Notas e observações das aulas desta criança. O professor vê só as que ele registrou. */
export function RegistrosAulaAluno({ criancaId }: { criancaId: string }) {
  const [pagina, setPagina] = useState(1);
  const buscar = useCallback(
    () => listarRegistrosAula({ criancaId, pagina, limite: LIMITE }),
    [criancaId, pagina],
  );
  const { dados, erro } = useConsulta(buscar);

  return (
    <Cartao titulo="Notas e observações das aulas">
      {erro ? (
        <MensagemErro mensagem={erro} />
      ) : !dados || dados.data.length === 0 ? (
        <EstadoVazio mensagem="Nenhuma nota ou observação registrada nas aulas." />
      ) : (
        <>
          <ul className="divide-y divide-divisor">
            {dados.data.map((registro) => (
              <li key={registro.id} className="py-3 first:pt-0 last:pb-0">
                <p className="text-corpo-sm text-texto-secundario">
                  {formatarData(registro.data)} • {registro.oficina.nome}
                  {registro.professor ? ` • ${registro.professor.nome}` : ""}
                </p>
                <p className="mt-1 text-corpo text-texto">
                  {registro.nota != null && <strong>Nota {formatarNumero(registro.nota)}</strong>}
                  {registro.nota != null && registro.observacao && " • "}
                  {registro.observacao}
                </p>
              </li>
            ))}
          </ul>
          {dados.meta.totalPages > 1 && (
            <div className="mt-4">
              <Paginacao
                paginaAtual={dados.meta.page}
                totalPaginas={dados.meta.totalPages}
                totalItens={dados.meta.total}
                itensPorPagina={LIMITE}
                nomeItens="registros"
                aoMudarPagina={setPagina}
              />
            </div>
          )}
        </>
      )}
    </Cartao>
  );
}
