"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatarData } from "@/lib/datas";
import { listarRelatos } from "@/services/relatos";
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

const LIMITE_POR_PAGINA = 10;

const OPCOES_STATUS: OpcaoSelect[] = [
  { valor: "NOVO", rotulo: "Novo" },
  { valor: "LIDO", rotulo: "Lido" },
  { valor: "CONTATO_REALIZADO", rotulo: "Contato realizado" },
];

function varianteStatus(status: StatusRelato) {
  if (status === "CONTATO_REALIZADO") return "sucesso" as const;
  if (status === "LIDO") return "info" as const;
  return "aviso" as const;
}

function rotuloStatus(status: StatusRelato) {
  if (status === "CONTATO_REALIZADO") return "Contato realizado";
  if (status === "LIDO") return "Lido";
  return "Novo";
}

export default function RelatosPage() {
  const [relatos, setRelatos] = useState<Relato[]>([]);
  const [statusFiltro, setStatusFiltro] = useState<StatusRelato | "">("");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");
  const [pagina, setPagina] = useState(1);
  const [totalItens, setTotalItens] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    listarRelatos({
      status: statusFiltro,
      de: dataInicio || undefined,
      ate: dataFim || undefined,
      pagina,
      limite: LIMITE_POR_PAGINA,
    })
      .then((resposta) => {
        if (!ativo) return;
        setRelatos(resposta.dados);
        setTotalItens(resposta.total);
        setTotalPaginas(resposta.totalPaginas);
        setErro("");
      })
      .catch((err: unknown) => {
        if (!ativo) return;
        setErro(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os relatos.",
        );
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [statusFiltro, dataInicio, dataFim, pagina]);

  function limparFiltros() {
    setCarregando(true);
    setStatusFiltro("");
    setDataInicio("");
    setDataFim("");
    setPagina(1);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-titulo-pagina text-texto">
          Relatos de comportamento
        </h1>
        <p className="mt-1 text-corpo-sm text-texto-secundario">
          Acompanhe os relatos registrados durante as aulas e o andamento com as
          famílias.
        </p>
      </div>

      <Cartao>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          <Select
            label="Status"
            placeholder="Todos"
            opcoes={OPCOES_STATUS}
            value={statusFiltro}
            onChange={(e) => {
              setCarregando(true);
              setStatusFiltro(e.target.value as StatusRelato | "");
              setPagina(1);
            }}
          />

          <Input
            label="De"
            type="date"
            value={dataInicio}
            onChange={(e) => {
              setCarregando(true);
              setDataInicio(e.target.value);
              setPagina(1);
            }}
          />

          <Input
            label="Até"
            type="date"
            value={dataFim}
            onChange={(e) => {
              setCarregando(true);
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
              setCarregando(true);
              setPagina(novaPagina);
            }}
          />
        </div>
      )}
    </div>
  );
}