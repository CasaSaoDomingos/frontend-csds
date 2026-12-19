import {
  Apple,
  BookOpen,
  CalendarDays,
  CalendarX,
  CircleCheck,
  CircleX,
  ClipboardList,
  Clock,
  FileText,
  GraduationCap,
  MessageSquare,
  Percent,
  School,
  ShieldCheck,
  UserCog,
  UserMinus,
  Users,
  UserX,
  type LucideIcon,
} from "lucide-react";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { GradeDeCartoes } from "@/components/ui/GradeDeCartoes";
import type { DashboardCoordenacao } from "@/types/dashboard";

const icone = (Icone: LucideIcon) => <Icone size={20} aria-hidden />;

const USUARIOS_POR_PERFIL = [
  { perfil: "ADMIN", titulo: "Administradores ativos", icone: ShieldCheck },
  { perfil: "COORDENADOR", titulo: "Coordenadores ativos", icone: UserCog },
  { perfil: "PROFESSOR", titulo: "Professores com acesso ativo", icone: GraduationCap },
] as const;

/** Mostra indicadores nomeados e compatíveis com o contrato da API. */
export function PainelCoordenacao({ dados }: { dados: DashboardCoordenacao }) {
  const { totais, aulas, pendencias, frequenciaMes, usuarios } = dados;
  return (
    <div className="grid gap-8">
      <GradeDeCartoes rotulo="Indicadores gerais">
        <CartaoMetrica titulo="Crianças ativas" valor={totais.criancasAtivas} cor="verde" icone={icone(Users)} />
        <CartaoMetrica titulo="Crianças sem turma" valor={totais.criancasSemTurma} cor="ambar" icone={icone(UserX)} />
        <CartaoMetrica titulo="Turmas ativas" valor={totais.turmasAtivas} cor="azul" icone={icone(School)} />
        <CartaoMetrica titulo="Oficinas ativas" valor={totais.oficinasAtivas} cor="verde" icone={icone(BookOpen)} />
        <CartaoMetrica titulo="Professores ativos" valor={totais.professoresAtivos} cor="azul" icone={icone(GraduationCap)} />
        <CartaoMetrica titulo="Aulas hoje" valor={aulas.sessoesHoje} cor="azul" icone={icone(CalendarDays)} />
        <CartaoMetrica titulo="Chamadas pendentes" valor={aulas.chamadasPendentes} cor="ambar" icone={icone(ClipboardList)} />
        <CartaoMetrica titulo="Aulas sem professor nos próximos 30 dias" valor={aulas.sessoesSemProfessorProximos30Dias} cor="ambar" icone={icone(CalendarX)} />
      </GradeDeCartoes>
      <section className="grid grid-cols-1 gap-4">
        <h2 className="text-titulo-cartao">Pendências</h2>
        <GradeDeCartoes>
          <CartaoMetrica titulo="Justificativas pendentes" valor={pendencias.justificativasPendentes} cor="ambar" icone={icone(FileText)} />
          <CartaoMetrica titulo="Alertas nutricionais abertos" valor={pendencias.alertasNutricionaisAbertos} cor="coral" icone={icone(Apple)} />
          <CartaoMetrica titulo="Relatos comportamentais novos" valor={pendencias.relatosComportamentoNovos} cor="ambar" icone={icone(MessageSquare)} />
        </GradeDeCartoes>
      </section>
      <section className="grid grid-cols-1 gap-4">
        <h2 className="text-titulo-cartao">Frequência no mês</h2>
        <GradeDeCartoes>
          <CartaoMetrica titulo="Presenças" valor={frequenciaMes.presentes} cor="verde" icone={icone(CircleCheck)} />
          <CartaoMetrica titulo="Faltas" valor={frequenciaMes.faltas} cor="coral" icone={icone(CircleX)} />
          <CartaoMetrica titulo="Presenças pendentes" valor={frequenciaMes.pendentes} cor="ambar" icone={icone(Clock)} />
          <CartaoMetrica titulo="Taxa de presença" valor={frequenciaMes.taxaPresenca === null ? "—" : `${frequenciaMes.taxaPresenca.toLocaleString("pt-BR")}%`} cor="verde" icone={icone(Percent)} />
        </GradeDeCartoes>
      </section>
      {usuarios && (
        <section className="grid grid-cols-1 gap-4">
          <h2 className="text-titulo-cartao">Usuários do sistema</h2>
          <GradeDeCartoes>
            {USUARIOS_POR_PERFIL.map(({ perfil, titulo, icone: Icone }) => (
              <CartaoMetrica key={perfil} titulo={titulo} valor={usuarios.ativosPorPerfil.find((usuario) => usuario.role === perfil)?.total ?? 0} cor="azul" icone={icone(Icone)} />
            ))}
            <CartaoMetrica titulo="Usuários inativos" valor={usuarios.inativos} cor="ambar" icone={icone(UserMinus)} />
          </GradeDeCartoes>
        </section>
      )}
    </div>
  );
}
