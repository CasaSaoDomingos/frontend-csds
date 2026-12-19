"use client";

import { useState } from "react";
import { FileDown, Lock } from "lucide-react";
import { useConsulta } from "@/hooks/useConsulta";
import { useSessao } from "@/contexts/SessaoContext";
import { buscarRanking, buscarSituacaoFechamento, fecharPeriodo } from "@/services/ranking";
import type { SituacaoFechamento } from "@/types/ranking";
import { listarTurmas } from "@/services/turmas";
import { exportarPdf } from "@/lib/pdf";
import { formatarDataHora, paraIsoLocal } from "@/lib/datas";
import { MESES, textoPeriodo } from "@/lib/periodo";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Fechamentos } from "./_components/Fechamentos";
import { AbaixoDoMinimoLista } from "./_components/AbaixoDoMinimoLista";
import { ListaRanking } from "./_components/ListaRanking";
import { chaveMovimento, useMovimentosRanking } from "./_components/useMovimentosRanking";

const agora = new Date();
/** De quanto em quanto tempo o ranking do período atual é buscado de novo. */
const ATUALIZAR_A_CADA = 10_000;
const ANOS = Array.from({ length: 4 }, (_, i) => agora.getFullYear() - i);
const HOJE = paraIsoLocal(agora);
type TipoPeriodo = "diario" | "mensal" | "anual";

export default function RankingPage() {
  const { usuario } = useSessao();
  const gestao = usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";
  const [tipo, setTipo] = useState<TipoPeriodo>("mensal");
  const [anoEscolhido, setAno] = useState(agora.getFullYear());
  const [mes, setMes] = useState(agora.getMonth() + 1);
  const [dataDia, setDataDia] = useState(HOJE);
  const [turmaId, setTurmaId] = useState("");
  // No diário, ano, mês e dia saem da data escolhida.
  const diario = tipo === "diario";
  const ano = diario ? Number(dataDia.slice(0, 4)) : anoEscolhido;
  const mesFiltro = diario ? Number(dataDia.slice(5, 7)) : tipo === "mensal" ? mes : undefined;
  const diaFiltro = diario ? Number(dataDia.slice(8, 10)) : undefined;

  // Período em andamento: o ranking muda a cada chamada, então a tela busca de novo sozinha.
  const aoVivo = diario
    ? dataDia === HOJE
    : ano === agora.getFullYear() && (tipo === "anual" || mes === agora.getMonth() + 1);
  const { dados, erro, carregando } = useConsulta(
    ["ranking", ano, mesFiltro, diaFiltro, turmaId],
    () => buscarRanking({ ano, mes: mesFiltro, dia: diaFiltro, turmaId: turmaId || undefined }),
    { atualizarACada: aoVivo ? ATUALIZAR_A_CADA : 0 },
  );
  const { movimentos, mudouEm } = useMovimentosRanking(
    dados,
    `${ano}-${mesFiltro ?? ""}-${diaFiltro ?? ""}-${turmaId}`,
  );
  const { dados: turmas } = useConsulta("turmas", listarTurmas);

  const [confirmando, setConfirmando] = useState(false);
  // Ao abrir a confirmação, pergunta à API se o período pode ser fechado (e, se não, por quê).
  const [situacao, setSituacao] = useState<{ dados: SituacaoFechamento | null; erro: string } | null>(null);

  async function abrirConfirmacao() {
    setFalha("");
    setSituacao(null);
    setConfirmando(true);
    try {
      setSituacao({ dados: await buscarSituacaoFechamento(ano, mesFiltro), erro: "" });
    } catch (e) {
      setSituacao({ dados: null, erro: e instanceof Error ? e.message : "Não foi possível verificar o período." });
    }
  }
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [versaoFechamentos, setVersaoFechamentos] = useState(0);
  const periodo = textoPeriodo(ano, mesFiltro, diaFiltro);

  async function fechar() {
    setOcupado(true);
    setFalha("");
    try {
      await fecharPeriodo(ano, mesFiltro);
      setConfirmando(false);
      setVersaoFechamentos((v) => v + 1);
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível fechar o período.");
    } finally {
      setOcupado(false);
    }
  }

  const nomeTurma = turmas?.find((t) => t.id === turmaId)?.nome;

  return (
    <div className="grid gap-6 print:[print-color-adjust:exact]">
      {/* Só aparece no PDF */}
      <div className="hidden print:block">
        <h1 className="text-titulo-pagina text-texto">Ranking de comportamento · {periodo}</h1>
        <p className="text-corpo-sm text-texto-secundario">
          {nomeTurma ?? "Todas as turmas"} · {dados?.parcial ? "Parcial" : "Período encerrado"} · Gerado em{" "}
          {formatarDataHora(new Date().toISOString())}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <h1 className="text-titulo-pagina text-texto">Ranking de comportamento</h1>
        <div className="flex flex-wrap gap-2">
          {/* Não existe fechamento de um dia: o diário é só para acompanhar. */}
          {gestao && !diario && (
            <Botao variante="contorno" icone={<Lock size={20} aria-hidden />} onClick={() => void abrirConfirmacao()}>
              Fechar período
            </Botao>
          )}
          <Botao
            variante="contorno"
            icone={<FileDown size={20} aria-hidden />}
            onClick={() => exportarPdf(`Ranking - ${periodo}`)}
            disabled={!dados}
          >
            Exportar PDF
          </Botao>
        </div>
      </div>

      <Cartao className="print:hidden">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            label="Período"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoPeriodo)}
            opcoes={[
              { valor: "diario", rotulo: "Diário" },
              { valor: "mensal", rotulo: "Mensal" },
              { valor: "anual", rotulo: "Anual" },
            ]}
          />
          {diario ? (
            <Input
              label="Dia"
              name="dia"
              type="date"
              max={HOJE}
              value={dataDia}
              onChange={(e) => setDataDia(e.target.value || HOJE)}
            />
          ) : (
            <Select label="Ano" value={String(anoEscolhido)} onChange={(e) => setAno(Number(e.target.value))} opcoes={ANOS.map((a) => ({ valor: String(a), rotulo: String(a) }))} />
          )}
          {tipo === "mensal" && (
            <Select
              label="Mês"
              value={String(mes)}
              onChange={(e) => setMes(Number(e.target.value))}
              opcoes={MESES.map((nome, i) => ({ valor: String(i + 1), rotulo: nome[0].toUpperCase() + nome.slice(1) }))}
            />
          )}
          <Select
            label="Turma"
            placeholder="Todas as turmas"
            value={turmaId}
            onChange={(e) => setTurmaId(e.target.value)}
            opcoes={(turmas ?? []).map((t) => ({ valor: t.id, rotulo: t.nome }))}
          />
        </div>
      </Cartao>

      {carregando ? (
        <Carregando />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : dados ? (
        <>
          {aoVivo && (
            <p className="flex flex-wrap items-center gap-2 text-corpo-sm text-texto-secundario print:hidden" aria-live="polite">
              <Badge variante="sucesso">Ao vivo</Badge>
              As estrelas lançadas na chamada entram no ranking na hora: esta tela se atualiza sozinha a cada 10
              segundos.
              {mudouEm && ` Última mudança às ${mudouEm.toLocaleTimeString("pt-BR")}.`}
            </p>
          )}
          <Cartao titulo="Como o ranking é calculado" className="print:hidden">
            <ul className="list-disc space-y-1 pl-5 text-corpo-sm text-texto">
              <li>
                A nota de cada aluno é a <strong>média das estrelas</strong> que recebeu na chamada no período
                {diario ? " (no dia escolhido)" : tipo === "mensal" ? " (no mês escolhido)" : " (no ano inteiro)"}. Presença sem estrelas, falta e aula
                cancelada não entram na média.
              </li>
              <li>
                {diario ? (
                  <>
                    Entra no ranking do dia quem <strong>recebeu estrelas</strong> naquele dia.
                  </>
                ) : (
                  <>
                    Para entrar, o aluno precisa de pelo menos <strong>{dados.minimoAvaliacoes}{" "}
                    {dados.minimoAvaliacoes === 1 ? "avaliação" : "avaliações"}</strong> no período. Assim, uma única
                    aula com 5 estrelas não coloca ninguém no topo.
                  </>
                )}
              </li>
              <li>
                Cada turma tem o seu ranking. Empate na média: fica na frente quem tem mais avaliações e, depois, mais
                presença. Se ainda empatar, os dois dividem a mesma posição.
              </li>
              {usuario?.role === "PROFESSOR" && <li>Você vê o top 10 de cada turma.</li>}
            </ul>
          </Cartao>
          {!dados.turmas.length ? (
            <EstadoVazio mensagem="Nenhuma chamada registrada neste período." />
          ) : (
            dados.turmas.map((turma) => (
              <Cartao
                key={turma.turmaId}
                titulo={turma.turma}
                className="break-inside-avoid"
                acao={dados.parcial ? <Badge variante="aviso">Parcial</Badge> : <Badge variante="info">Período encerrado</Badge>}
              >
                {turma.ranking.length ? (
                  <ListaRanking
                    itens={turma.ranking}
                    movimento={(criancaId) => movimentos.get(chaveMovimento(turma.turmaId, criancaId))}
                  />
                ) : (
                  <EstadoVazio mensagem="Ainda não há alunos com avaliações suficientes." />
                )}
                {turma.abaixoDoMinimo && turma.abaixoDoMinimo.length > 0 && (
                  <AbaixoDoMinimoLista itens={turma.abaixoDoMinimo} minimo={dados.minimoAvaliacoes} />
                )}
              </Cartao>
            ))
          )}
        </>
      ) : null}

      {/* A key muda quando um período é fechado aqui: a lista é montada de novo e busca os dados. */}
      {gestao && <Fechamentos key={versaoFechamentos} ano={ano} />}

      <Modal aberto={confirmando} aoFechar={() => setConfirmando(false)} titulo="Fechar período">
        <div className="grid gap-4">
          {!situacao ? (
            <Carregando mensagem="Verificando o período..." />
          ) : situacao.erro ? (
            <MensagemErro mensagem={situacao.erro} />
          ) : situacao.dados?.podeFechar ? (
            <p className="text-corpo text-texto">
              Fechar o ranking de <strong>{periodo}</strong>? O resultado vira oficial e não muda mais.
            </p>
          ) : (
            <p className="text-corpo text-texto">
              O ranking de <strong>{periodo}</strong> não pode ser fechado agora. {situacao.dados?.motivo}
            </p>
          )}
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            {situacao?.dados?.podeFechar ? (
              <>
                <Botao variante="contorno" onClick={() => setConfirmando(false)} disabled={ocupado}>
                  Cancelar
                </Botao>
                <Botao onClick={fechar} disabled={ocupado}>
                  {ocupado ? "Fechando..." : "Fechar período"}
                </Botao>
              </>
            ) : (
              <Botao variante="contorno" onClick={() => setConfirmando(false)}>
                Entendi
              </Botao>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
}
