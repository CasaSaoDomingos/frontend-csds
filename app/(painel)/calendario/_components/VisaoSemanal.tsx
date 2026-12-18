"use client";

import { useState } from "react";
import { DIAS_SEMANA } from "@/constants/diasSemana";
import { useConsulta } from "@/hooks/useConsulta";
import { adicionarDias, formatarData, inicioDaSemana, paraIsoLocal } from "@/lib/datas";
import { listarSessoes } from "@/services/calendario";
import type { ProfessorResumo, SessaoAula } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Select, type OpcaoSelect } from "@/components/ui/Select";
import { CartaoAula } from "./CartaoAula";
import { ModalCancelarAula } from "./ModalCancelarAula";
import { ModalEditarAula } from "./ModalEditarAula";
import { ModalExcluirAula } from "./ModalExcluirAula";
import { ModalRemarcarAula } from "./ModalRemarcarAula";

export type FiltrosSemana = { turmaId: string; oficinaId: string };

type VisaoSemanalProps = {
  /** A semana e os filtros ficam na página para não se perderem ao trocar de aba. */
  domingoSemana: Date;
  aoMudarSemana: (domingo: Date) => void;
  filtros: FiltrosSemana;
  aoMudarFiltros: (filtros: FiltrosSemana) => void;
  opcoesTurmas: OpcaoSelect[];
  opcoesOficinas: OpcaoSelect[];
  professores: ProfessorResumo[];
  podeEditar: boolean;
  /** Chamado depois de editar, remarcar, cancelar, excluir ou trocar o professor. */
  aoAlterar: () => void;
};

/** Aba "Visão semanal": as aulas de domingo a sábado, com filtros de turma e oficina. */
export function VisaoSemanal({
  domingoSemana,
  aoMudarSemana,
  filtros,
  aoMudarFiltros,
  opcoesTurmas,
  opcoesOficinas,
  professores,
  podeEditar,
  aoAlterar,
}: VisaoSemanalProps) {
  const [paraRemarcar, setParaRemarcar] = useState<SessaoAula | null>(null);
  const [paraCancelar, setParaCancelar] = useState<SessaoAula | null>(null);
  const [paraEditar, setParaEditar] = useState<SessaoAula | null>(null);
  const [paraExcluir, setParaExcluir] = useState<SessaoAula | null>(null);

  const dias = Array.from({ length: 7 }, (_, indice) => adicionarDias(domingoSemana, indice));
  const dataDe = paraIsoLocal(dias[0]);
  const dataAte = paraIsoLocal(dias[6]);
  const { turmaId, oficinaId } = filtros;

  // Cada combinação de semana e filtros é uma consulta; enquanto a resposta dela não chega, mostra "Carregando".
  const { dados: sessoes, erro, carregando } = useConsulta(
    ["sessoes", dataDe, dataAte, turmaId, oficinaId],
    () => listarSessoes({ de: dataDe, ate: dataAte, turmaId: turmaId || undefined, oficinaId: oficinaId || undefined }),
  );

  return (
    <div className="space-y-6">
      {/* Controles da semana + filtros */}
      <Cartao>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Botao variante="contorno" tamanho="pequeno" onClick={() => aoMudarSemana(adicionarDias(domingoSemana, -7))}>
              ‹ Semana anterior
            </Botao>
            <Botao variante="contorno" tamanho="pequeno" onClick={() => aoMudarSemana(inicioDaSemana(new Date()))}>
              Semana atual
            </Botao>
            <Botao variante="contorno" tamanho="pequeno" onClick={() => aoMudarSemana(adicionarDias(domingoSemana, 7))}>
              Próxima semana ›
            </Botao>
            <span className="ml-2 text-corpo-sm font-bold text-texto">
              {formatarData(`${dataDe}T00:00:00.000Z`)} a {formatarData(`${dataAte}T00:00:00.000Z`)}
            </span>
          </div>

          <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2">
            <Select
              label="Turma"
              placeholder="Todas as turmas"
              opcoes={opcoesTurmas}
              value={turmaId}
              onChange={(e) => aoMudarFiltros({ ...filtros, turmaId: e.target.value })}
            />
            <Select
              label="Oficina"
              placeholder="Todas as oficinas"
              opcoes={opcoesOficinas}
              value={oficinaId}
              onChange={(e) => aoMudarFiltros({ ...filtros, oficinaId: e.target.value })}
            />
          </div>
        </div>
      </Cartao>

      {carregando ? (
        <Carregando mensagem="Carregando aulas da semana..." />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : (
        <div className="grid gap-4 md:grid-cols-7">
          {dias.map((dia) => {
            const isoDia = paraIsoLocal(dia);
            const aulasDoDia = (sessoes ?? [])
              .filter((s) => s.data.slice(0, 10) === isoDia)
              .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

            return (
              <section key={isoDia} className="flex flex-col gap-3 rounded-cartao bg-superficie p-4 shadow-suave">
                <header className="border-b border-divisor pb-2">
                  <p className="text-corpo-sm font-bold text-texto">{DIAS_SEMANA[dia.getDay()]?.nome}</p>
                  <p className="text-corpo-sm text-texto-secundario">{formatarData(`${isoDia}T00:00:00.000Z`)}</p>
                </header>

                {aulasDoDia.length === 0 ? (
                  <p className="py-4 text-center text-corpo-sm text-texto-secundario">Sem aulas</p>
                ) : (
                  <div className="space-y-3">
                    {aulasDoDia.map((aula) => (
                      <CartaoAula
                        key={aula.id}
                        aula={aula}
                        podeEditar={podeEditar}
                        professores={professores}
                        aoEditar={() => setParaEditar(aula)}
                        aoRemarcar={() => setParaRemarcar(aula)}
                        aoCancelar={() => setParaCancelar(aula)}
                        aoExcluir={() => setParaExcluir(aula)}
                        aoAlterar={aoAlterar}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {paraRemarcar && (
        <ModalRemarcarAula
          sessao={paraRemarcar}
          aoFechar={() => setParaRemarcar(null)}
          aoSalvar={() => {
            setParaRemarcar(null);
            aoAlterar();
          }}
        />
      )}
      {paraEditar && (
        <ModalEditarAula
          sessao={paraEditar}
          opcoesOficinas={opcoesOficinas}
          opcoesTurmas={opcoesTurmas}
          aoFechar={() => setParaEditar(null)}
          aoSalvar={() => {
            setParaEditar(null);
            aoAlterar();
          }}
        />
      )}
      {paraExcluir && (
        <ModalExcluirAula
          sessao={paraExcluir}
          aoFechar={() => setParaExcluir(null)}
          aoExcluir={() => {
            setParaExcluir(null);
            aoAlterar();
          }}
          aoCancelar={() => {
            setParaCancelar(paraExcluir);
            setParaExcluir(null);
          }}
        />
      )}
      {paraCancelar && (
        <ModalCancelarAula
          sessao={paraCancelar}
          aoFechar={() => setParaCancelar(null)}
          aoSalvar={() => {
            setParaCancelar(null);
            aoAlterar();
          }}
        />
      )}
    </div>
  );
}
