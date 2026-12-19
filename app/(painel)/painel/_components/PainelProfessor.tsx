"use client";

import Link from "next/link";
import { CalendarDays, CalendarRange, ChevronRight, ClipboardList } from "lucide-react";
import { ROTAS } from "@/constants/rotas";
import { useAbrirPeloPainel } from "@/contexts/VisitaPeloPainelContext";
import { formatarData } from "@/lib/datas";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { GradeDeCartoes } from "@/components/ui/GradeDeCartoes";
import type { DashboardProfessor, SessaoResumo } from "@/types/dashboard";
import { doPainel } from "./destinos";

type ListaSessoesProps = {
  id: string;
  titulo: string;
  sessoes: SessaoResumo[];
  /** Para onde cada aula leva: a chamada ou a semana dela no calendário. */
  destino: (sessao: SessaoResumo) => string;
};

function ListaSessoes({ id, titulo, sessoes, destino }: ListaSessoesProps) {
  const aoAbrir = useAbrirPeloPainel();
  return (
    <section id={id} className="grid scroll-mt-6 gap-3 rounded-cartao bg-superficie p-5 shadow-suave sm:p-6">
      <h2 className="text-titulo-cartao">{titulo}</h2>
      {sessoes.length === 0 ? <p className="text-texto-secundario">Nenhuma aula.</p> : (
        <ul className="grid divide-y divide-divisor">
          {sessoes.map((sessao) => (
            <li key={sessao.id}>
              <Link
                href={destino(sessao)}
                onClick={aoAbrir}
                className="-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5 hover:bg-fundo"
              >
                <span>
                  {sessao.oficina.nome} — {formatarData(sessao.data)} — {sessao.horaInicio}
                  {sessao.turma ? ` — ${sessao.turma.nome}` : ""}
                </span>
                <ChevronRight size={16} aria-hidden className="shrink-0 text-texto-secundario" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const paraChamada = (sessao: SessaoResumo) => `${ROTAS.chamada}/${sessao.id}`;
const paraCalendario = (sessao: SessaoResumo) => doPainel(ROTAS.calendario, { data: sessao.data.slice(0, 10) });

export function PainelProfessor({ dados }: { dados: DashboardProfessor }) {
  const aoAbrir = useAbrirPeloPainel();
  return (
    // Mesmos espaços do painel da coordenação: gap-8 entre grupos, gap-4/sm:gap-6 entre cartões.
    <div className="grid gap-8">
      <GradeDeCartoes rotulo="Resumo das aulas">
        <CartaoMetrica titulo="Aulas de hoje" valor={dados.sessoesHoje.length} cor="azul" icone={<CalendarDays size={20} aria-hidden />} href={doPainel(ROTAS.chamada)} aoClicar={aoAbrir} />
        <CartaoMetrica titulo="Aulas nos próximos 7 dias" valor={dados.proximasSessoes.length} cor="verde" icone={<CalendarRange size={20} aria-hidden />} href={doPainel(ROTAS.calendario)} aoClicar={aoAbrir} />
        {/* As chamadas pendentes não têm página própria: o cartão desce até a lista delas, logo abaixo. */}
        <CartaoMetrica titulo="Chamadas pendentes" valor={dados.chamadasPendentes.length} cor="ambar" icone={<ClipboardList size={20} aria-hidden />} href="#chamadas-pendentes" />
      </GradeDeCartoes>
      {/* Em tela larga, as três listas ficam lado a lado; abaixo disso, uma embaixo da outra. */}
      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-3">
        <ListaSessoes id="aulas-de-hoje" titulo="Aulas de hoje" sessoes={dados.sessoesHoje} destino={paraChamada} />
        <ListaSessoes id="proximos-7-dias" titulo="Próximos 7 dias" sessoes={dados.proximasSessoes} destino={paraCalendario} />
        <ListaSessoes id="chamadas-pendentes" titulo="Chamadas pendentes" sessoes={dados.chamadasPendentes} destino={paraChamada} />
      </div>
    </div>
  );
}
