"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSessao } from "@/contexts/SessaoContext";
import { useAtualizarConsultas, useConsulta } from "@/hooks/useConsulta";
import { inicioDaSemana } from "@/lib/datas";
import { listarOficinasCalendario, listarProfessores, listarTurmasCalendario } from "@/services/calendario";
import type { HorarioAula } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { AbaDiasNaoLetivos } from "./_components/AbaDiasNaoLetivos";
import { AbaHorarios } from "./_components/AbaHorarios";
import { ModalDiaNaoLetivo } from "./_components/ModalDiaNaoLetivo";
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
  // ?data=AAAA-MM-DD abre a semana daquele dia (ex.: uma aula sem professor, vinda do painel).
  const parametros = useSearchParams();
  const [domingoSemana, setDomingoSemana] = useState<Date>(() => {
    const data = parametros.get("data");
    const dia = data && /^\d{4}-\d{2}-\d{2}$/.test(data) ? new Date(`${data}T12:00:00`) : new Date();
    return inicioDaSemana(Number.isNaN(dia.getTime()) ? new Date() : dia);
  });
  const [filtros, setFiltros] = useState<FiltrosSemana>({ turmaId: "", oficinaId: "" });

  // Listas de apoio (selects e professores)
  // Falhas isoladas nas listas de apoio não bloqueiam o calendário.
  const turmas = useConsulta("turmas-calendario", listarTurmasCalendario).dados ?? [];
  const oficinas = useConsulta("oficinas-calendario", listarOficinasCalendario).dados ?? [];
  const professores = useConsulta(podeEditar ? "professores" : null, listarProfessores).dados ?? [];

  // Somar 1 faz a parte correspondente buscar os dados de novo.
  const atualizarConsultas = useAtualizarConsultas();

  // Modais abertos pelos botões do cabeçalho (horário: null = novo; undefined = fechado)
  const [horarioNoModal, setHorarioNoModal] = useState<HorarioAula | null | undefined>(undefined);
  const [diaAberto, setDiaAberto] = useState(false);

  // Mexer em horários ou dias não letivos também muda as aulas da semana.
  const recarregarSessoes = () => void atualizarConsultas("sessoes");
  const recarregarHorarios = () => void atualizarConsultas("horarios", "sessoes");
  const recarregarDias = () => void atualizarConsultas("dias-nao-letivos", "sessoes");
  const opcoesTurmas = turmas.map((t) => ({ valor: t.id, rotulo: t.nome }));
  // Agendar e marcar dia sem aula só nas turmas ativas (a API recusa as desativadas);
  // o filtro da semana continua com todas, para ver aulas antigas.
  const opcoesTurmasAtivas = turmas.filter((t) => t.ativa !== false).map((t) => ({ valor: t.id, rotulo: t.nome }));
  const opcoesOficinas = oficinas.map((o) => ({ valor: o.id, rotulo: o.nome }));

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-titulo-pagina text-texto">Calendário de aulas</h1>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            {podeEditar
              ? "Agende as oficinas em \"Novo horário\": escolha o período e os dias da semana, e as aulas aparecem aqui."
              : "Acompanhe suas aulas agendadas na semana."}
          </p>
        </div>

        {podeEditar && (
          <div className="flex flex-wrap items-center gap-3">
            {abaAtiva === "DIAS_NAO_LETIVOS" ? (
              <Botao onClick={() => setDiaAberto(true)}>Novo dia não letivo</Botao>
            ) : (
              <Botao onClick={() => setHorarioNoModal(null)}>Novo horário</Botao>
            )}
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
          opcoesTurmasAtivas={opcoesTurmasAtivas}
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
      {horarioNoModal !== undefined && (
        <ModalHorario
          horario={horarioNoModal}
          opcoesOficinas={opcoesOficinas}
          opcoesTurmas={opcoesTurmasAtivas}
          professores={professores}
          aoFechar={() => setHorarioNoModal(undefined)}
          aoSalvar={recarregarHorarios}
        />
      )}

      {diaAberto && (
        <ModalDiaNaoLetivo
          opcoesTurmas={opcoesTurmasAtivas}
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
