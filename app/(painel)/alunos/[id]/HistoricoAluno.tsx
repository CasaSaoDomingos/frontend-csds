"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useSessao } from "@/contexts/SessaoContext";
import {
  buscarRelatorioComportamentoAluno,
  criarHistoricoAluno,
  listarHistoricoAluno,
} from "@/services/alunos";
import { listarDominios } from "@/services/dominios";
import type { HistoricoAluno as ItemHistorico } from "@/types/aluno";
import type { Paginado } from "@/types/api";
import type {
  MediaEstrelasResumo,
  RelatorioComportamentoAluno,
} from "@/types/historico";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Estrelas } from "@/components/ui/Estrelas";
import { MensagemErro } from "@/components/ui/MensagemErro";

const LIMITE_PAGINA = 10;
const CLASSE_CAMPO =
  "rounded-input border-(length:--borda-input) border-divisor bg-superficie px-3 py-2.5 text-corpo text-texto outline-none focus:border-secundaria focus:ring-4 focus:ring-azul-suave";

const STATUS_RELATO: Record<
  string,
  { texto: string; variante: "aviso" | "info" | "sucesso" | "neutro" }
> = {
  NOVO: { texto: "Novo", variante: "aviso" },
  LIDO: { texto: "Lido", variante: "info" },
  CONTATO_REALIZADO: { texto: "Contato realizado", variante: "sucesso" },
};

const msgErro = (err: unknown, fallback: string) =>
  err instanceof Error ? err.message : fallback;

function hojeIso() {
  const agora = new Date();
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, "0")}-${String(agora.getDate()).padStart(2, "0")}`;
}

function formatarData(valor?: string | null) {
  if (!valor) return "—";
  const [ano, mes, dia] = valor.slice(0, 10).split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : valor;
}

function formatarMedia({ media, avaliacoes }: MediaEstrelasResumo) {
  if (media === null || avaliacoes === 0) return "Sem avaliações no período";
  const num = media.toLocaleString("pt-BR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  });
  return `${num} · ${avaliacoes} ${avaliacoes === 1 ? "avaliação" : "avaliações"}`;
}

function extrairTiposHistorico(dominios: unknown): string[] {
  const bruto = (dominios as { tiposHistorico?: unknown } | null)?.tiposHistorico;
  if (!Array.isArray(bruto)) return [];
  return bruto
    .map((item) => {
      if (typeof item === "string") return item;
      const obj = item as { valor?: unknown; nome?: unknown; label?: unknown } | null;
      return typeof obj?.valor === "string"
        ? obj.valor
        : typeof obj?.nome === "string"
          ? obj.nome
          : typeof obj?.label === "string"
            ? obj.label
            : null;
    })
    .filter((v): v is string => Boolean(v));
}

export function HistoricoAluno({ criancaId }: { criancaId: string }) {
  const { usuario } = useSessao();
  const podeVerComportamento =
    usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";

  const [pagina, setPagina] = useState(1);
  const [versao, setVersao] = useState(0);
  const [historico, setHistorico] = useState<Paginado<ItemHistorico> | null>(null);
  const [carregandoHistorico, setCarregandoHistorico] = useState(true);
  const [erroHistorico, setErroHistorico] = useState("");

  const [tiposHistorico, setTiposHistorico] = useState<string[]>([]);
  const [tipo, setTipo] = useState("");
  const [dataEvento, setDataEvento] = useState(hojeIso());
  const [descricao, setDescricao] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erroForm, setErroForm] = useState("");
  const [sucessoForm, setSucessoForm] = useState("");

  const [relatorio, setRelatorio] = useState<RelatorioComportamentoAluno | null>(null);
  const [carregandoComportamento, setCarregandoComportamento] = useState(podeVerComportamento);
  const [erroComportamento, setErroComportamento] = useState("");

  useEffect(() => {
    let ativo = true;
    listarHistoricoAluno(criancaId, pagina, LIMITE_PAGINA)
      .then((dados) => {
        if (!ativo) return;
        setHistorico(dados);
        setErroHistorico("");
      })
      .catch((err) => {
        if (ativo) setErroHistorico(msgErro(err, "Não foi possível carregar o histórico do aluno."));
      })
      .finally(() => {
        if (ativo) setCarregandoHistorico(false);
      });
    return () => {
      ativo = false;
    };
  }, [criancaId, pagina, versao]);

  useEffect(() => {
    let ativo = true;
    listarDominios()
      .then((dominios) => {
        if (!ativo) return;
        const lista = extrairTiposHistorico(dominios);
        setTiposHistorico(lista);
        setTipo((atual) => atual || lista[0] || "");
      })
      .catch(() => {
        if (ativo) setTiposHistorico([]);
      });
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    if (!podeVerComportamento) return;
    let ativo = true;
    buscarRelatorioComportamentoAluno(criancaId)
      .then((dados) => {
        if (!ativo) return;
        setRelatorio(dados);
        setErroComportamento("");
      })
      .catch((err) => {
        if (ativo) setErroComportamento(msgErro(err, "Não foi possível carregar o resumo de comportamento."));
      })
      .finally(() => {
        if (ativo) setCarregandoComportamento(false);
      });
    return () => {
      ativo = false;
    };
  }, [criancaId, podeVerComportamento]);

  function irParaPagina(novaPagina: number) {
    setCarregandoHistorico(true);
    setPagina(novaPagina);
  }

  async function handleSalvarRegistro(e: FormEvent) {
    e.preventDefault();
    setErroForm("");
    setSucessoForm("");

    const descricaoLimpa = descricao.trim();
    if (!tipo) return setErroForm("Selecione o tipo do registro.");
    if (!dataEvento) return setErroForm("Informe a data do evento.");
    if (dataEvento > hojeIso()) return setErroForm("A data do evento não pode ser no futuro.");
    if (descricaoLimpa.length < 3) return setErroForm("A descrição deve ter pelo menos 3 caracteres.");

    setSalvando(true);
    try {
      await criarHistoricoAluno(criancaId, { tipo, descricao: descricaoLimpa, dataEvento });
      setDescricao("");
      setDataEvento(hojeIso());
      setSucessoForm("Registro adicionado ao histórico.");
      setCarregandoHistorico(true);
      if (pagina !== 1) setPagina(1);
      else setVersao((v) => v + 1);
    } catch (err) {
      setErroForm(msgErro(err, "Não foi possível salvar o registro no histórico."));
    } finally {
      setSalvando(false);
    }
  }

  const totalPaginas = historico?.meta?.totalPages ?? 1;

  return (
    <div className="space-y-6">
      {podeVerComportamento && (
        <Cartao titulo="Resumo de comportamento">
          {carregandoComportamento ? (
            <Carregando mensagem="Carregando resumo de comportamento..." />
          ) : erroComportamento ? (
            <MensagemErro mensagem={erroComportamento} />
          ) : !relatorio ? (
            <EstadoVazio mensagem="Sem dados de comportamento para este aluno." />
          ) : (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["Média no mês", relatorio.comportamento.mes],
                    ["Média no ano", relatorio.comportamento.ano],
                  ] as const
                ).map(([rotulo, resumo]) => (
                  <div key={rotulo} className="rounded-input border border-divisor bg-fundo p-4">
                    <p className="text-corpo-sm font-medium text-texto-secundario">{rotulo}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Estrelas valor={resumo.media !== null ? Math.round(resumo.media) : null} />
                      <span className="text-corpo-sm font-bold text-texto">
                        {formatarMedia(resumo)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <h3 className="text-corpo font-bold text-texto">Últimas chamadas</h3>
                {relatorio.ultimasChamadas.length === 0 ? (
                  <p className="text-corpo-sm text-texto-secundario">
                    Nenhuma chamada registrada recentemente.
                  </p>
                ) : (
                  <div className="overflow-x-auto rounded-input border border-divisor">
                    <table className="w-full text-left text-corpo-sm">
                      <thead className="border-b border-divisor bg-fundo text-texto-secundario">
                        <tr>
                          <th className="px-3 py-2 font-medium">Data</th>
                          <th className="px-3 py-2 font-medium">Oficina</th>
                          <th className="px-3 py-2 font-medium">Presença</th>
                          <th className="px-3 py-2 font-medium">Estrelas</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-divisor">
                        {relatorio.ultimasChamadas.map((chamada) => {
                          const presente = chamada.status === "PRESENTE";
                          return (
                            <tr key={`${chamada.sessaoId}-${chamada.data}-${chamada.horaInicio}`}>
                              <td className="px-3 py-2 text-texto">{formatarData(chamada.data)}</td>
                              <td className="px-3 py-2 text-texto">{chamada.oficina.nome}</td>
                              <td className="px-3 py-2">
                                <Badge variante={presente ? "sucesso" : "perigo"}>
                                  {presente ? "Presente" : chamada.faltaJustificada ? "Falta justificada" : "Faltou"}
                                </Badge>
                              </td>
                              <td className="px-3 py-2">
                                {presente ? (
                                  <Estrelas valor={chamada.comportamento} />
                                ) : (
                                  <span className="text-texto-secundario">—</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-corpo font-bold text-texto">Relatos mais recentes</h3>
                {relatorio.relatoriosComportamento.length === 0 ? (
                  <p className="text-corpo-sm text-texto-secundario">
                    Nenhum relato registrado para este aluno.
                  </p>
                ) : (
                  <ul className="divide-y divide-divisor rounded-input border border-divisor">
                    {relatorio.relatoriosComportamento.map((relato) => {
                      const status = STATUS_RELATO[relato.status] ?? {
                        texto: relato.status,
                        variante: "neutro" as const,
                      };
                      return (
                        <li
                          key={relato.id}
                          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variante={status.variante}>{status.texto}</Badge>
                              <span className="text-corpo-sm text-texto-secundario">
                                {formatarData(relato.createdAt)} • {relato.sessao.oficina.nome}
                              </span>
                            </div>
                            <p className="mt-1 truncate text-corpo-sm text-texto">{relato.texto}</p>
                          </div>
                          <Link
                            href={`/relatos/${relato.id}`}
                            className="text-corpo-sm font-medium text-secundaria hover:underline"
                          >
                            Ver relato →
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>
          )}
        </Cartao>
      )}

      <Cartao titulo="Novo registro no histórico">
        <form onSubmit={handleSalvarRegistro} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <label htmlFor="historico-tipo" className="text-corpo-sm font-medium text-texto">
                Tipo
              </label>
              <select
                id="historico-tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                required
                className={CLASSE_CAMPO}
              >
                <option value="">Selecione o tipo</option>
                {tiposHistorico.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="historico-data" className="text-corpo-sm font-medium text-texto">
                Data do evento
              </label>
              <input
                id="historico-data"
                type="date"
                value={dataEvento}
                max={hojeIso()}
                onChange={(e) => setDataEvento(e.target.value)}
                required
                className={CLASSE_CAMPO}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="historico-descricao" className="text-corpo-sm font-medium text-texto">
              Descrição
            </label>
            <textarea
              id="historico-descricao"
              rows={3}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              required
              placeholder="Descreva o acontecimento. Registros não podem ser editados ou excluídos."
              className={`w-full ${CLASSE_CAMPO}`}
            />
          </div>

          {erroForm && <MensagemErro mensagem={erroForm} />}
          {sucessoForm && (
            <div className="rounded-input bg-verde-suave p-3 text-corpo-sm font-bold text-texto">
              {sucessoForm}
            </div>
          )}

          <div className="flex justify-end">
            <Botao type="submit" disabled={salvando}>
              {salvando ? "Salvando..." : "Registrar no histórico"}
            </Botao>
          </div>
        </form>
      </Cartao>

      <Cartao titulo="Linha do tempo">
        {carregandoHistorico ? (
          <Carregando mensagem="Carregando histórico..." />
        ) : erroHistorico ? (
          <MensagemErro mensagem={erroHistorico} />
        ) : !historico || historico.data.length === 0 ? (
          <EstadoVazio mensagem="Nenhum evento registrado no histórico deste aluno." />
        ) : (
          <div className="space-y-6">
            <ol className="relative space-y-4 border-l-2 border-divisor pl-5">
              {historico.data.map((evento) => (
                <li key={evento.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[25px] top-1.5 size-2.5 rounded-full bg-primaria"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-corpo-sm font-bold text-texto">
                      {formatarData(evento.dataEvento)}
                    </span>
                    <Badge variante={evento.automatico ? "neutro" : "info"}>
                      {evento.tipo}
                    </Badge>
                    {evento.automatico && <Badge variante="aviso">Automático</Badge>}
                    {evento.registradoPor?.nome && (
                      <span className="text-corpo-sm text-texto-secundario">
                        por {evento.registradoPor.nome}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-corpo text-texto">{evento.descricao}</p>
                </li>
              ))}
            </ol>

            {totalPaginas > 1 && (
              <div className="flex items-center justify-between border-t border-divisor pt-4">
                <span className="text-corpo-sm text-texto-secundario">
                  Página {pagina} de {totalPaginas}
                </span>
                <div className="flex gap-2">
                  <Botao
                    variante="contorno"
                    tamanho="pequeno"
                    disabled={pagina <= 1 || carregandoHistorico}
                    onClick={() => irParaPagina(Math.max(1, pagina - 1))}
                  >
                    Anterior
                  </Botao>
                  <Botao
                    variante="contorno"
                    tamanho="pequeno"
                    disabled={pagina >= totalPaginas || carregandoHistorico}
                    onClick={() => irParaPagina(Math.min(totalPaginas, pagina + 1))}
                  >
                    Próxima
                  </Botao>
                </div>
              </div>
            )}
          </div>
        )}
      </Cartao>
    </div>
  );
}