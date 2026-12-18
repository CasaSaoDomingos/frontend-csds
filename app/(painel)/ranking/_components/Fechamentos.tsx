"use client";

import { useCallback, useState, type FormEvent } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { useSessao } from "@/contexts/SessaoContext";
import { buscarFechamento, listarFechamentos, reabrirFechamento } from "@/services/ranking";
import { formatarDataHora } from "@/lib/datas";
import { textoPeriodo } from "@/lib/periodo";
import type { Fechamento, FechamentoResumo } from "@/types/ranking";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Paginacao } from "@/components/ui/Paginacao";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import { ListaRanking } from "./ListaRanking";

/** Fechamentos oficiais do ano: lista, detalhe e reabertura (só ADMIN). */
export function Fechamentos({ ano }: { ano: number }) {
  const { usuario } = useSessao();
  const [pagina, setPagina] = useState(1);
  const buscar = useCallback(() => listarFechamentos(ano, pagina), [ano, pagina]);
  const { dados, erro, carregando, recarregar } = useConsulta(buscar);

  const [aberto, setAberto] = useState<Fechamento | null>(null);
  const [reabrindo, setReabrindo] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function abrir(resumo: FechamentoResumo) {
    setFalha("");
    setReabrindo(false);
    try {
      setAberto(await buscarFechamento(resumo.id));
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível abrir o fechamento.");
    }
  }

  async function reabrir(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!aberto) return;
    setOcupado(true);
    setFalha("");
    try {
      await reabrirFechamento(aberto.id, motivo.trim());
      setAberto(null);
      setMotivo("");
      recarregar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível reabrir o fechamento.");
    } finally {
      setOcupado(false);
    }
  }

  const colunas: ColunaTabela<FechamentoResumo>[] = [
    { chave: "periodo", cabecalho: "Período", renderizar: (f) => textoPeriodo(f.ano, f.mes) },
    { chave: "tipo", cabecalho: "Tipo", renderizar: (f) => (f.tipo === "mensal" ? "Mensal" : "Anual") },
    {
      chave: "situacao",
      cabecalho: "Situação",
      renderizar: (f) => (f.ativo ? <Badge variante="sucesso">Oficial</Badge> : <Badge variante="neutro">Reaberto</Badge>),
    },
    { chave: "colocados", cabecalho: "Crianças", renderizar: (f) => f.totalColocados },
    { chave: "fechadoEm", cabecalho: "Fechado em", renderizar: (f) => `${formatarDataHora(f.criadoEm)} · ${f.criadoPor ?? "—"}` },
    {
      chave: "acoes",
      cabecalho: "Ações",
      renderizar: (f) => (
        <Botao variante="contorno" tamanho="pequeno" onClick={() => abrir(f)}>
          Ver
        </Botao>
      ),
    },
  ];

  return (
    <Cartao titulo={`Fechamentos de ${ano}`} className="print:hidden">
      {falha && !aberto && <MensagemErro mensagem={falha} />}
      {carregando ? (
        <Carregando />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : !dados?.data.length ? (
        <EstadoVazio mensagem="Nenhum período fechado neste ano." />
      ) : (
        <>
          <Tabela colunas={colunas} dados={dados.data} extrairChave={(f) => f.id} />
          <Paginacao
            paginaAtual={dados.meta.page}
            totalPaginas={dados.meta.totalPages}
            totalItens={dados.meta.total}
            itensPorPagina={10}
            nomeItens="fechamentos"
            aoMudarPagina={setPagina}
          />
        </>
      )}

      <Modal
        aberto={aberto !== null}
        aoFechar={() => setAberto(null)}
        titulo={aberto ? `Ranking oficial · ${textoPeriodo(aberto.ano, aberto.mes)}` : ""}
      >
        {aberto && (
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center gap-2 text-corpo-sm text-texto-secundario">
              {aberto.ativo ? <Badge variante="sucesso">Oficial</Badge> : <Badge variante="neutro">Reaberto</Badge>}
              Fechado em {formatarDataHora(aberto.criadoEm)} por {aberto.criadoPor ?? "—"}
            </div>
            {!aberto.ativo && (
              <p className="text-corpo-sm text-texto">
                Reaberto em {aberto.reabertoEm ? formatarDataHora(aberto.reabertoEm) : "—"} por {aberto.reabertoPor ?? "—"}:{" "}
                {aberto.motivoReabertura}
              </p>
            )}
            {aberto.turmas.map((turma) => (
              <div key={turma.turmaId} className="grid gap-2">
                <h3 className="text-corpo font-bold text-texto">{turma.turma}</h3>
                {turma.ranking.length ? <ListaRanking itens={turma.ranking} /> : <EstadoVazio mensagem="Ninguém colocado." />}
              </div>
            ))}

            {usuario?.role === "ADMIN" && aberto.ativo && (
              reabrindo ? (
                <form onSubmit={reabrir} className="grid gap-3 border-t border-divisor pt-4">
                  <AreaTexto
                    label="Motivo da reabertura"
                    rows={3}
                    minLength={3}
                    maxLength={500}
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    ajuda={`${motivo.length}/500 caracteres (mínimo 3)`}
                    required
                  />
                  {falha && <MensagemErro mensagem={falha} />}
                  <div className="flex justify-end gap-2">
                    <Botao variante="contorno" onClick={() => setReabrindo(false)} disabled={ocupado}>
                      Cancelar
                    </Botao>
                    <Botao type="submit" variante="perigo" disabled={ocupado}>
                      {ocupado ? "Reabrindo..." : "Reabrir fechamento"}
                    </Botao>
                  </div>
                </form>
              ) : (
                <div className="flex justify-end border-t border-divisor pt-4">
                  <Botao variante="contorno" onClick={() => { setFalha(""); setReabrindo(true); }}>
                    Reabrir
                  </Botao>
                </div>
              )
            )}
          </div>
        )}
      </Modal>
    </Cartao>
  );
}
