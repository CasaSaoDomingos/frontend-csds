"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FileDown } from "lucide-react";
import { useConsulta } from "@/hooks/useConsulta";
import { useFiltroDaUrl } from "@/hooks/useFiltroDaUrl";
import { formatarData } from "@/lib/datas";
import { exportarPdf } from "@/lib/pdf";
import { buscarTodosRelatos, listarRelatos } from "@/services/relatos";
import type { Relato, StatusRelato } from "@/types/relato";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Paginacao } from "@/components/ui/Paginacao";
import { Select, type OpcaoSelect } from "@/components/ui/Select";
import { RelatosParaImpressao } from "./_components/RelatosParaImpressao";
import { rotuloStatus, varianteStatus } from "./_components/statusRelato";

const LIMITE_POR_PAGINA = 10;

const OPCOES_STATUS: OpcaoSelect[] = [
  { valor: "NOVO", rotulo: "Novo" },
  { valor: "LIDO", rotulo: "Lido" },
  { valor: "CONTATO_REALIZADO", rotulo: "Contato realizado" },
];

/** Os filtros em texto, para o topo do PDF. */
function descreverFiltros(status: StatusRelato | "", de: string, ate: string) {
  const textoStatus = status ? `Status: ${rotuloStatus(status)}` : "Todos os status";
  const periodo =
    de && ate
      ? `De ${formatarData(de)} até ${formatarData(ate)}`
      : de
        ? `A partir de ${formatarData(de)}`
        : ate
          ? `Até ${formatarData(ate)}`
          : "Todo o período";
  return `${textoStatus} · ${periodo}`;
}

export default function RelatosPage() {
  // ?status=NOVO chega do painel (cartão "Relatos comportamentais novos").
  const [statusFiltro, setStatusFiltro] = useFiltroDaUrl<StatusRelato | "">("status", "", [
    "NOVO",
    "LIDO",
    "CONTATO_REALIZADO",
  ]);
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [pagina, setPagina] = useState(1);
  const { dados, erro, carregando } = useConsulta(
    ["relatos", statusFiltro, dataInicio, dataFim, pagina],
    () =>
      listarRelatos({
        status: statusFiltro,
        de: dataInicio || undefined,
        ate: dataFim || undefined,
        pagina,
        limite: LIMITE_POR_PAGINA,
      }),
  );
  const relatos: Relato[] = dados?.dados ?? [];
  const totalItens = dados?.total ?? 0;
  const totalPaginas = dados?.totalPaginas ?? 1;

  // PDF da lista: busca todos os relatos dos filtros (não só esta página) e abre a impressão.
  const refImpressao = useRef<HTMLDivElement>(null);
  const [relatosImpressao, setRelatosImpressao] = useState<Relato[] | null>(null);
  const [preparandoPdf, setPreparandoPdf] = useState(false);
  const [erroPdf, setErroPdf] = useState("");
  const filtrosEmTexto = descreverFiltros(statusFiltro, dataInicio, dataFim);

  async function exportarLista() {
    setPreparandoPdf(true);
    setErroPdf("");
    try {
      const todos = await buscarTodosRelatos({
        status: statusFiltro,
        de: dataInicio || undefined,
        ate: dataFim || undefined,
      });
      // Desenha o documento antes de abrir a impressão.
      flushSync(() => setRelatosImpressao(todos));
      exportarPdf("Relatos de comportamento", refImpressao.current);
    } catch (err) {
      setErroPdf(err instanceof Error ? err.message : "Não foi possível preparar o PDF dos relatos.");
    } finally {
      setPreparandoPdf(false);
    }
  }

  function limparFiltros() {
    setStatusFiltro("");
    setDataInicio("");
    setDataFim("");
    setPagina(1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h1 className="text-titulo-pagina text-texto">
            Relatos de comportamento
          </h1>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            Acompanhe os relatos registrados durante as aulas e o andamento com as
            famílias.
          </p>
        </div>
        <Botao
          variante="contorno"
          className="shrink-0 self-start"
          icone={<FileDown size={20} aria-hidden />}
          onClick={exportarLista}
          disabled={preparandoPdf || totalItens === 0}
          title="Todos os relatos dos filtros escolhidos, não só os desta página"
        >
          {preparandoPdf ? "Preparando PDF..." : "Exportar PDF"}
        </Botao>
      </div>

      {erroPdf && <MensagemErro mensagem={erroPdf} />}

      <Cartao>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          <Select
            label="Status"
            placeholder="Todos"
            opcoes={OPCOES_STATUS}
            value={statusFiltro}
            onChange={(e) => {
              setStatusFiltro(e.target.value as StatusRelato | "");
              setPagina(1);
            }}
          />

          <Input
            label="De"
            type="date"
            value={dataInicio}
            onChange={(e) => {
              setDataInicio(e.target.value);
              setPagina(1);
            }}
          />

          <Input
            label="Até"
            type="date"
            value={dataFim}
            onChange={(e) => {
              setDataFim(e.target.value);
              setPagina(1);
            }}
          />

          <div>
            <Botao
              variante="contorno"
              onClick={limparFiltros}
              disabled={!statusFiltro && !dataInicio && !dataFim}
              className="w-full"
            >
              Limpar filtros
            </Botao>
          </div>
        </div>
      </Cartao>

      {carregando ? (
        <Carregando mensagem="Carregando relatos..." />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : relatos.length === 0 ? (
        <EstadoVazio mensagem="Nenhum relato encontrado para os filtros selecionados." />
      ) : (
        <div className="space-y-3">
          {relatos.map((relato) => {
            const nomeProfessor =
              relato.professor?.nome ?? relato.autor?.nome ?? "—";

            return (
              <Cartao key={relato.id}>
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-titulo-cartao text-texto">
                        {relato.crianca.nome}
                      </h2>
                      <Badge variante={varianteStatus(relato.status)}>
                        {rotuloStatus(relato.status)}
                      </Badge>
                    </div>

                    <p className="text-corpo-sm text-texto-secundario">
                      Oficina: <strong>{relato.sessao.oficina.nome}</strong> •
                      Aula em <strong>{formatarData(relato.sessao.data)}</strong>
                    </p>

                    <p className="text-corpo-sm text-texto-secundario">
                      Professor(a): <strong>{nomeProfessor}</strong>
                    </p>
                  </div>

                  <div className="shrink-0">
                    <Link href={`/relatos/${relato.id}`}>
                      <Botao variante="contorno">Ver relato</Botao>
                    </Link>
                  </div>
                </div>
              </Cartao>
            );
          })}

          <Paginacao
            paginaAtual={pagina}
            totalPaginas={totalPaginas}
            totalItens={totalItens}
            itensPorPagina={LIMITE_POR_PAGINA}
            nomeItens="relatos"
            aoMudarPagina={(novaPagina) => {
              setPagina(novaPagina);
            }}
          />
        </div>
      )}

      {relatosImpressao && (
        <RelatosParaImpressao ref={refImpressao} relatos={relatosImpressao} filtros={filtrosEmTexto} />
      )}
    </div>
  );
}