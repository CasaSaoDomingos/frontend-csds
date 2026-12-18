"use client";

import { useEffect, useState } from "react";
import { useSessao } from "@/contexts/SessaoContext";
import { adicionarDias, inicioDaSemana, paraIsoLocal } from "@/lib/datas";
import { listarOficinasCalendario, listarProfessores, listarTurmasCalendario } from "@/services/calendario";
import type { HorarioAula, OpcaoSimples, ProfessorResumo } from "@/types/calendario";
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
  const [turmas, setTurmas] = useState<OpcaoSimples[]>([]);
  const [oficinas, setOficinas] = useState<OpcaoSimples[]>([]);
  const [professores, setProfessores] = useState<ProfessorResumo[]>([]);

  // Somar 1 faz a parte correspondente buscar os dados de novo.
  const [recargaSessoes, setRecargaSessoes] = useState(0);
  const [recargaHorarios, setRecargaHorarios] = useState(0);
  const [recargaDias, setRecargaDias] = useState(0);

  // Modais abertos pelos botões do cabeçalho (horário: null = novo; undefined = fechado)
  const [gerarAberto, setGerarAberto] = useState(false);
  const [horarioNoModal, setHorarioNoModal] = useState<HorarioAula | null | undefined>(undefined);
  const [diaAberto, setDiaAberto] = useState(false);

  useEffect(() => {
    let ativo = true;

    Promise.all([
      listarTurmasCalendario(),
      listarOficinasCalendario(),
      podeEditar ? listarProfessores() : Promise.resolve([]),
    ])
      .then(([listaTurmas, listaOficinas, listaProfessores]) => {
        if (!ativo) return;
        setTurmas(listaTurmas);
        setOficinas(listaOficinas);
        setProfessores(listaProfessores);
      })
      .catch(() => {
        // Falhas isoladas não bloqueiam o calendário
      });

    return () => {
      ativo = false;
    };
  }, [podeEditar]);

  const recarregarSessoes = () => setRecargaSessoes((atual) => atual + 1);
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
          recarga={recargaSessoes}
          aoAlterar={recarregarSessoes}
        />
      )}

      {/* A key nova recria a aba, que busca os dados de novo. */}
      {podeEditar && abaAtiva === "HORARIOS" && (
        <AbaHorarios
          key={recargaHorarios}
          aoEditar={setHorarioNoModal}
          aoAlterar={() => setRecargaHorarios((atual) => atual + 1)}
        />
      )}

      {podeEditar && abaAtiva === "DIAS_NAO_LETIVOS" && (
        <AbaDiasNaoLetivos key={recargaDias} aoAlterar={() => setRecargaDias((atual) => atual + 1)} />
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
            setRecargaHorarios((atual) => atual + 1);
          }}
        />
      )}

      {diaAberto && (
        <ModalDiaNaoLetivo
          opcoesTurmas={opcoesTurmas}
          aoFechar={() => setDiaAberto(false)}
          aoSalvar={() => {
            setDiaAberto(false);
            setRecargaDias((atual) => atual + 1);
          }}
        />
      )}
    </div>
  );
}
