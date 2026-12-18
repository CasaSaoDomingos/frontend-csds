import { CalendarDays, CalendarRange, ClipboardList } from "lucide-react";
import { formatarData } from "@/lib/datas";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { GradeDeCartoes } from "@/components/ui/GradeDeCartoes";
import type { DashboardProfessor, SessaoResumo } from "@/types/dashboard";

function ListaSessoes({ titulo, sessoes }: { titulo: string; sessoes: SessaoResumo[] }) {
  return (
    <section className="grid gap-3 rounded-cartao bg-superficie p-5 shadow-suave sm:p-6">
      <h2 className="text-titulo-cartao">{titulo}</h2>
      {sessoes.length === 0 ? <p className="text-texto-secundario">Nenhuma aula.</p> : (
        <ul className="grid divide-y divide-divisor">
          {sessoes.map((sessao) => (
            <li key={sessao.id} className="py-2.5">
              {sessao.oficina.nome} — {formatarData(sessao.data)} — {sessao.horaInicio}
              {sessao.turma ? ` — ${sessao.turma.nome}` : ""}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PainelProfessor({ dados }: { dados: DashboardProfessor }) {
  return (
    // Mesmos espaços do painel da coordenação: gap-8 entre grupos, gap-4/sm:gap-6 entre cartões.
    <div className="grid gap-8">
      <GradeDeCartoes rotulo="Resumo das aulas">
        <CartaoMetrica titulo="Aulas de hoje" valor={dados.sessoesHoje.length} cor="azul" icone={<CalendarDays size={20} aria-hidden />} />
        <CartaoMetrica titulo="Aulas nos próximos 7 dias" valor={dados.proximasSessoes.length} cor="verde" icone={<CalendarRange size={20} aria-hidden />} />
        <CartaoMetrica titulo="Chamadas pendentes" valor={dados.chamadasPendentes.length} cor="ambar" icone={<ClipboardList size={20} aria-hidden />} />
      </GradeDeCartoes>
      {/* Em tela larga, as três listas ficam lado a lado; abaixo disso, uma embaixo da outra. */}
      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-3">
        <ListaSessoes titulo="Aulas de hoje" sessoes={dados.sessoesHoje} />
        <ListaSessoes titulo="Próximos 7 dias" sessoes={dados.proximasSessoes} />
        <ListaSessoes titulo="Chamadas pendentes" sessoes={dados.chamadasPendentes} />
      </div>
    </div>
  );
}
