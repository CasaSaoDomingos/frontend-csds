
/** Apresenta totais, pendências, frequência e indicadores administrativos. */
import type { DashboardCoordenacao } from "@/types/dashboard";
export function PainelCoordenacao({ dados }: {
    dados: DashboardCoordenacao;
}) {
    return <div className="grid gap-4">
      {Object.entries({
        Totais: dados.totais,
          Aulas: dados.aulas,
          Pendências: dados.pendencias,
          Frequência: {
            Presentes: dados.frequenciaMes.presentes,
            Faltas: dados.frequenciaMes.faltas,
            Pendentes: dados.frequenciaMes.pendentes,
            "Taxa de presença (%)": dados.frequenciaMes.taxaPresenca
        },
          ...(dados.usuarios ? { Usuários: {
                ...Object.fromEntries(dados.usuarios.ativosPorPerfil.map(i => [
                    i.role,
                    i.total
                ])),
            Inativos: dados.usuarios.inativos
            } } : {})
    }).map(([titulo, valores]) => <section key={titulo}>
        <h2 className="text-titulo-cartao">
          {titulo}
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          {Object.entries(valores).map(([nome, valor]) => <article
              key={nome}
              className="bg-superficie p-4 rounded-cartao"
            >
            <p>
              {nome.replace(/([A-Z])/g, " $1")}
            </p>
            <strong className="text-kpi">
              {valor}
            </strong>
          </article>)}
        </div>
      </section>)}
    </div>;
}
