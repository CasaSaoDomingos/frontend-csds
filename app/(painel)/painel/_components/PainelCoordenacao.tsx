import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import type { DashboardCoordenacao } from "@/types/dashboard";

/** Mostra indicadores nomeados e compatíveis com o contrato da API. */
export function PainelCoordenacao({ dados }: { dados: DashboardCoordenacao }) {
  const { totais, aulas, pendencias, frequenciaMes, usuarios } = dados;
  return (
    <div className="grid gap-6">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Indicadores gerais">
        <CartaoMetrica titulo="Crianças ativas" valor={totais.criancasAtivas} cor="verde" />
        <CartaoMetrica titulo="Crianças sem turma" valor={totais.criancasSemTurma} cor="ambar" />
        <CartaoMetrica titulo="Turmas ativas" valor={totais.turmasAtivas} cor="azul" />
        <CartaoMetrica titulo="Oficinas ativas" valor={totais.oficinasAtivas} cor="verde" />
        <CartaoMetrica titulo="Professores ativos" valor={totais.professoresAtivos} cor="azul" />
        <CartaoMetrica titulo="Aulas hoje" valor={aulas.sessoesHoje} cor="azul" />
        <CartaoMetrica titulo="Chamadas pendentes" valor={aulas.chamadasPendentes} cor="ambar" />
        <CartaoMetrica titulo="Aulas sem professor nos próximos 30 dias" valor={aulas.sessoesSemProfessorProximos30Dias} cor="ambar" />
      </section>
      <section className="grid gap-4">
        <h2 className="text-titulo-cartao">Pendências</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CartaoMetrica titulo="Justificativas pendentes" valor={pendencias.justificativasPendentes} cor="ambar" />
          <CartaoMetrica titulo="Alertas nutricionais abertos" valor={pendencias.alertasNutricionaisAbertos} cor="coral" />
          <CartaoMetrica titulo="Relatos comportamentais novos" valor={pendencias.relatosComportamentoNovos} cor="ambar" />
        </div>
      </section>
      <section className="grid gap-4">
        <h2 className="text-titulo-cartao">Frequência no mês</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <CartaoMetrica titulo="Presenças" valor={frequenciaMes.presentes} cor="verde" />
          <CartaoMetrica titulo="Faltas" valor={frequenciaMes.faltas} cor="coral" />
          <CartaoMetrica titulo="Presenças pendentes" valor={frequenciaMes.pendentes} cor="ambar" />
          <CartaoMetrica titulo="Taxa de presença" valor={frequenciaMes.taxaPresenca === null ? "—" : `${frequenciaMes.taxaPresenca.toLocaleString("pt-BR")}%`} cor="verde" />
        </div>
      </section>
      {usuarios && (
        <section className="grid gap-4">
          <h2 className="text-titulo-cartao">Usuários do sistema</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(["ADMIN", "COORDENADOR", "PROFESSOR"] as const).map((perfil) => (
              <CartaoMetrica key={perfil} titulo={{ ADMIN: "Administradores ativos", COORDENADOR: "Coordenadores ativos", PROFESSOR: "Professores com acesso ativo" }[perfil]} valor={usuarios.ativosPorPerfil.find((usuario) => usuario.role === perfil)?.total ?? 0} cor="azul" />
            ))}
            <CartaoMetrica titulo="Usuários inativos" valor={usuarios.inativos} cor="ambar" />
          </div>
        </section>
      )}
    </div>
  );
}
