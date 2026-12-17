import { formatarData } from "@/lib/datas";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import type { DashboardProfessor, SessaoResumo } from "@/types/dashboard";

function ListaSessoes({ titulo, sessoes }: { titulo: string; sessoes: SessaoResumo[] }) {
  return (
    <section className="grid gap-3 rounded-cartao bg-superficie p-4 shadow-suave">
      <h2 className="text-titulo-cartao">{titulo}</h2>
      {sessoes.length === 0 ? <p>Nenhuma aula.</p> : (
        <ul className="grid gap-2">
          {sessoes.map((sessao) => (
            <li key={sessao.id}>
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
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <CartaoMetrica titulo="Aulas de hoje" valor={dados.sessoesHoje.length} cor="azul" />
        <CartaoMetrica titulo="Aulas nos próximos 7 dias" valor={dados.proximasSessoes.length} cor="verde" />
        <CartaoMetrica titulo="Chamadas pendentes" valor={dados.chamadasPendentes.length} cor="ambar" />
      </div>
      <ListaSessoes titulo="Aulas de hoje" sessoes={dados.sessoesHoje} />
      <ListaSessoes titulo="Próximos 7 dias" sessoes={dados.proximasSessoes} />
      <ListaSessoes titulo="Chamadas pendentes" sessoes={dados.chamadasPendentes} />
    </div>
  );
}
