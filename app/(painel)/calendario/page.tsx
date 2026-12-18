"use client";

import { useState } from "react";
import { useSessao } from "@/contexts/SessaoContext";
import { useAtualizarConsultas, useConsulta } from "@/hooks/useConsulta";
import { adicionarDias, inicioDaSemana, paraIsoLocal } from "@/lib/datas";
import { listarOficinasCalendario, listarProfessores, listarTurmasCalendario } from "@/services/calendario";
import type { HorarioAula } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { AbaDiasNaoLetivos } from "./_components/AbaDiasNaoLetivos";
import { AbaHorarios } from "./_components/AbaHorarios";
import { AulaAvulsa } from "./_components/AulaAvulsa";
import { ModalDiaNaoLetivo } from "./_components/ModalDiaNaoLetivo";
import { ModalGerarAulas } from "./_components/ModalGerarAulas";
import { ModalHorario } from "./_components/ModalHorario";
import { VisaoSemanal, type FiltrosSemana } from "./_components/VisaoSemanal";

type AbaCalendario = "SEMANA" | "HORARIOS" | "DIAS_NAO_LETIVOS";

const ABAS: { valor: AbaCalendario; rotulo: string }[] = [
  { valor: "SEMANA", rotulo: "Visão semanal" },
  { valor: "HORARIOS", rotulo: "Horários" },
  { valor: "DIAS_NAO_LETIVOS", rotulo: "Dias não letivos" },
];

/**
 * Calendário de aulas. Cada aba e cada modal fica em `_components/`; aqui ficam só o cabeçalho,
 * as abas e o que é compartilhado entre elas (a semana na tela, os filtros e as listas de apoio).
 */
export default function CalendarioPage() {
  const { usuario } = useSessao();
  const podeEditar = usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";

  const [abaAtiva, setAbaAtiva] = useState<AbaCalendario>("SEMANA");
  const [domingoSemana, setDomingoSemana] = useState<Date>(() => inicioDaSemana(new Date()));
  const [filtros, setFiltros] = useState<FiltrosSemana>({ turmaId: "", oficinaId: "" });

  // Listas de apoio (selects e professores)
  // Falhas isoladas nas listas de apoio não bloqueiam o calendário.
  const turmas = useConsulta("turmas-calendario", listarTurmasCalendario).dados ?? [];
  const oficinas = useConsulta("oficinas-calendario", listarOficinasCalendario).dados ?? [];
  const professores = useConsulta(podeEditar ? "professores" : null, listarProfessores).dados ?? [];

  // Somar 1 faz a parte correspondente buscar os dados de novo.
  const atualizarConsultas = useAtualizarConsultas();

  // Modais abertos pelos botões do cabeçalho (horário: null = novo; undefined = fechado)
  const [gerarAberto, setGerarAberto] = useState(false);
  const [horarioNoModal, setHorarioNoModal] = useState<HorarioAula | null | undefined>(undefined);
  const [diaAberto, setDiaAberto] = useState(false);

  // Mexer em horários ou dias não letivos também muda as aulas da semana.
  const recarregarSessoes = () => void atualizarConsultas("sessoes");
  const recarregarHorarios = () => void atualizarConsultas("horarios", "sessoes");
  const recarregarDias = () => void atualizarConsultas("dias-nao-letivos", "sessoes");
  const opcoesTurmas = turmas.map((t) => ({ valor: t.id, rotulo: t.nome }));
  const opcoesOficinas = oficinas.map((o) => ({ valor: o.id, rotulo: o.nome }));

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-titulo-pagina text-texto">Calendário de aulas</h1>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            {podeEditar
              ? "Acompanhe a grade semanal, gerencie horários, dias não letivos e sessões."
              : "Acompanhe suas aulas agendadas na semana."}
          </p>
        </div>

        {podeEditar && (
          <div className="flex flex-wrap items-center gap-3">
            <Botao variante="contorno" onClick={() => setGerarAberto(true)}>
              Gerar aulas
            </Botao>
            <AulaAvulsa oficinas={oficinas} turmas={turmas} professores={professores} aoCriar={recarregarSessoes} />
            {abaAtiva === "HORARIOS" && <Botao onClick={() => setHorarioNoModal(null)}>Novo horário</Botao>}
            {abaAtiva === "DIAS_NAO_LETIVOS" && <Botao onClick={() => setDiaAberto(true)}>Novo dia não letivo</Botao>}
          </div>
        )}
      </div>

      {/* Navegação por abas (apenas ADMIN e COORDENADOR) */}
      {podeEditar && (
        <div className="flex flex-wrap gap-2 border-b border-divisor pb-3">
          {ABAS.map((aba) => (
            <Botao
              key={aba.valor}
              variante={abaAtiva === aba.valor ? "primario" : "contorno"}
              tamanho="pequeno"
              onClick={() => setAbaAtiva(aba.valor)}
            >
              {aba.rotulo}
            </Botao>
          ))}
        </div>
      )}

      {abaAtiva === "SEMANA" && (
        <VisaoSemanal
          domingoSemana={domingoSemana}
          aoMudarSemana={setDomingoSemana}
          filtros={filtros}
          aoMudarFiltros={setFiltros}
          opcoesTurmas={opcoesTurmas}
          opcoesOficinas={opcoesOficinas}
          professores={professores}
          podeEditar={podeEditar}
          aoAlterar={recarregarSessoes}
        />
      )}

      {podeEditar && abaAtiva === "HORARIOS" && (
        <AbaHorarios aoEditar={setHorarioNoModal} aoAlterar={recarregarHorarios} />
      )}

      {podeEditar && abaAtiva === "DIAS_NAO_LETIVOS" && (
        <AbaDiasNaoLetivos aoAlterar={recarregarDias} />
      )}

      {/* Os modais só existem enquanto estão abertos, então sempre abrem com o formulário limpo. */}
      {gerarAberto && (
        <ModalGerarAulas
          deInicial={paraIsoLocal(domingoSemana)}
          ateInicial={paraIsoLocal(adicionarDias(domingoSemana, 6))}
          aoFechar={() => setGerarAberto(false)}
          aoGerar={recarregarSessoes}
        />
      )}

      {horarioNoModal !== undefined && (
        <ModalHorario
          horario={horarioNoModal}
          opcoesOficinas={opcoesOficinas}
          opcoesTurmas={opcoesTurmas}
          professores={professores}
          aoFechar={() => setHorarioNoModal(undefined)}
          aoSalvar={() => {
            setHorarioNoModal(undefined);
            recarregarHorarios();
          }}
        />
      )}

      {diaAberto && (
        <ModalDiaNaoLetivo
          opcoesTurmas={opcoesTurmas}
          aoFechar={() => setDiaAberto(false)}
          aoSalvar={() => {
            setDiaAberto(false);
            recarregarDias();
          }}
        />
      )}
    </div>
  );
}
