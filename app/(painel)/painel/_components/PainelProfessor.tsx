
/** Apresenta aulas de hoje, próximas aulas e chamadas pendentes. */
import type { DashboardProfessor } from "@/types/dashboard";
export function PainelProfessor({ dados }: {
    dados: DashboardProfessor;
}) {
    return <div className="grid gap-4">
      {([
        [
            "Aulas de hoje",
            dados.sessoesHoje
        ],
          [
            "Próximos 7 dias",
            dados.proximasSessoes
        ],
          [
            "Chamadas pendentes",
            dados.chamadasPendentes
        ]
    ] as const).map(([titulo, lista]) => <section
          key={titulo}
          className="bg-superficie p-4 rounded-cartao"
        >
        <h2>{titulo} ({lista.length})</h2>
        {lista.length === 0 ? <p>Nenhuma aula.</p> : lista.map(a => <p key={a.id}>{a.oficina?.nome} — {a.data.slice(0, 10)} — {a.horaInicio}</p>)}
      </section>)}
    </div>;
}
