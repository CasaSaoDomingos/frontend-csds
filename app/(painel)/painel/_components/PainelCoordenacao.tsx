"use client";

import { useState } from "react";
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
import { ROTAS } from "@/constants/rotas";
import { useAbrirPeloPainel } from "@/contexts/VisitaPeloPainelContext";
import { listarProfessores, listarSessoes } from "@/services/calendario";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { GradeDeCartoes } from "@/components/ui/GradeDeCartoes";
import type { DashboardCoordenacao } from "@/types/dashboard";
import { ListaNoModal, type ItemDaLista } from "./ListaNoModal";
import { diasDepois, doPainel, emOrdem, itemDaAula } from "./destinos";

const icone = (Icone: LucideIcon) => <Icone size={20} aria-hidden />;

const USUARIOS_POR_PERFIL = [
  { perfil: "ADMIN", titulo: "Administradores ativos", icone: ShieldCheck },
  { perfil: "COORDENADOR", titulo: "Coordenadores ativos", icone: UserCog },
  { perfil: "PROFESSOR", titulo: "Professores com acesso ativo", icone: GraduationCap },
] as const;

type ListaAberta = "chamadasPendentes" | "semProfessor" | "professores" | null;

/**
 * Indicadores do painel da coordenação. Cada cartão leva à página com os itens que ele conta
 * (já filtrada) ou, quando não há uma página assim, abre a lista ali mesmo.
 */
export function PainelCoordenacao({ dados }: { dados: DashboardCoordenacao }) {
  const { totais, aulas, pendencias, frequenciaMes, usuarios, hoje } = dados;
  const [lista, setLista] = useState<ListaAberta>(null);
  const fechar = () => setLista(null);
  // A coordenação não abre a página Usuários (só o administrador): vê os professores numa lista.
  const ehAdmin = dados.perfil === "ADMIN";
  // Cartão que abre uma página: ela abre só com o filtro do cartão (veja VisitaPeloPainelContext).
  const aoAbrir = useAbrirPeloPainel();
  const link = (href: string) => ({ href, aoClicar: aoAbrir });

  // Mesmas regras da contagem no backend (GET /relatorios/dashboard).
  async function chamadasPendentes(): Promise<ItemDaLista[]> {
    const sessoes = await listarSessoes({ de: diasDepois(hoje, -30), ate: diasDepois(hoje, -1) });
    return emOrdem(sessoes.filter((sessao) => sessao.status === "AGENDADA")).map((sessao) =>
      itemDaAula(sessao, `${ROTAS.chamada}/${sessao.id}`),
    );
  }
  async function aulasSemProfessor(): Promise<ItemDaLista[]> {
    const sessoes = await listarSessoes({ de: hoje, ate: diasDepois(hoje, 30) });
    return emOrdem(sessoes.filter((sessao) => sessao.status === "AGENDADA" && !sessao.professores?.length)).map(
      (sessao) => itemDaAula(sessao, doPainel(ROTAS.calendario, { data: sessao.data.slice(0, 10) })),
    );
  }
  async function professores(): Promise<ItemDaLista[]> {
    return (await listarProfessores()).map((professor) => ({ id: professor.id, titulo: professor.nome }));
  }

  return (
    <div className="grid gap-8">
      <GradeDeCartoes rotulo="Indicadores gerais">
        <CartaoMetrica titulo="Crianças ativas" valor={totais.criancasAtivas} cor="verde" icone={icone(Users)} {...link(doPainel(ROTAS.alunos))} />
        <CartaoMetrica titulo="Crianças sem turma" valor={totais.criancasSemTurma} cor="ambar" icone={icone(UserX)} {...link(doPainel(ROTAS.alunos, { turma: "sem-turma" }))} />
        <CartaoMetrica titulo="Turmas ativas" valor={totais.turmasAtivas} cor="azul" icone={icone(School)} {...link(doPainel(ROTAS.turmas))} />
        <CartaoMetrica titulo="Oficinas ativas" valor={totais.oficinasAtivas} cor="verde" icone={icone(BookOpen)} {...link(doPainel(ROTAS.oficinas))} />
        <CartaoMetrica
          titulo="Professores ativos"
          valor={totais.professoresAtivos}
          cor="azul"
          icone={icone(GraduationCap)}
          {...(ehAdmin
            ? link(doPainel(ROTAS.usuarios, { perfil: "PROFESSOR", situacao: "ativos" }))
            : { aoClicar: () => setLista("professores") })}
        />
        <CartaoMetrica titulo="Aulas hoje" valor={aulas.sessoesHoje} cor="azul" icone={icone(CalendarDays)} {...link(doPainel(ROTAS.chamada))} />
        <CartaoMetrica titulo="Chamadas pendentes" valor={aulas.chamadasPendentes} cor="ambar" icone={icone(ClipboardList)} aoClicar={() => setLista("chamadasPendentes")} />
        <CartaoMetrica titulo="Aulas sem professor nos próximos 30 dias" valor={aulas.sessoesSemProfessorProximos30Dias} cor="ambar" icone={icone(CalendarX)} aoClicar={() => setLista("semProfessor")} />
      </GradeDeCartoes>
      <section className="grid grid-cols-1 gap-4">
        <h2 className="text-titulo-cartao">Pendências</h2>
        <GradeDeCartoes>
          <CartaoMetrica titulo="Justificativas pendentes" valor={pendencias.justificativasPendentes} cor="ambar" icone={icone(FileText)} {...link(doPainel(ROTAS.justificativas))} />
          <CartaoMetrica titulo="Alertas nutricionais abertos" valor={pendencias.alertasNutricionaisAbertos} cor="coral" icone={icone(Apple)} {...link(doPainel(`${ROTAS.nutricao}/alertas`))} />
          <CartaoMetrica titulo="Relatos comportamentais novos" valor={pendencias.relatosComportamentoNovos} cor="ambar" icone={icone(MessageSquare)} {...link(doPainel(ROTAS.relatos, { status: "NOVO" }))} />
        </GradeDeCartoes>
      </section>
      <section className="grid grid-cols-1 gap-4">
        <h2 className="text-titulo-cartao">Frequência no mês</h2>
        <GradeDeCartoes>
          <CartaoMetrica titulo="Presenças" valor={frequenciaMes.presentes} cor="verde" icone={icone(CircleCheck)} {...link(doPainel(ROTAS.frequencia))} />
          <CartaoMetrica titulo="Faltas" valor={frequenciaMes.faltas} cor="coral" icone={icone(CircleX)} {...link(doPainel(ROTAS.frequencia))} />
          <CartaoMetrica titulo="Presenças pendentes" valor={frequenciaMes.pendentes} cor="ambar" icone={icone(Clock)} {...link(doPainel(ROTAS.frequencia))} />
          <CartaoMetrica titulo="Taxa de presença" valor={frequenciaMes.taxaPresenca === null ? "—" : `${frequenciaMes.taxaPresenca.toLocaleString("pt-BR")}%`} cor="verde" icone={icone(Percent)} {...link(doPainel(ROTAS.frequencia))} />
        </GradeDeCartoes>
      </section>
      {usuarios && (
        <section className="grid grid-cols-1 gap-4">
          <h2 className="text-titulo-cartao">Usuários do sistema</h2>
          <GradeDeCartoes>
            {USUARIOS_POR_PERFIL.map(({ perfil, titulo, icone: Icone }) => (
              <CartaoMetrica
                key={perfil}
                titulo={titulo}
                valor={usuarios.ativosPorPerfil.find((usuario) => usuario.role === perfil)?.total ?? 0}
                cor="azul"
                icone={icone(Icone)}
                {...link(doPainel(ROTAS.usuarios, { perfil, situacao: "ativos" }))}
              />
            ))}
            <CartaoMetrica titulo="Usuários inativos" valor={usuarios.inativos} cor="ambar" icone={icone(UserMinus)} {...link(doPainel(ROTAS.usuarios, { situacao: "inativos" }))} />
          </GradeDeCartoes>
        </section>
      )}

      <ListaNoModal
        titulo="Chamadas pendentes"
        explicacao="Aulas dos últimos 30 dias que ainda estão sem chamada. Clique numa aula para fazer a chamada."
        aberto={lista === "chamadasPendentes"}
        aoFechar={fechar}
        chave="chamadas-pendentes"
        buscar={chamadasPendentes}
        vazio="Nenhuma chamada pendente."
      />
      <ListaNoModal
        titulo="Aulas sem professor"
        explicacao="Aulas dos próximos 30 dias sem professor escalado. Clique numa aula para abrir a semana dela no calendário e escalar um professor."
        aberto={lista === "semProfessor"}
        aoFechar={fechar}
        chave="aulas-sem-professor"
        buscar={aulasSemProfessor}
        vazio="Todas as aulas dos próximos 30 dias têm professor."
      />
      <ListaNoModal
        titulo="Professores ativos"
        explicacao="Professores com acesso ao sistema. Para cadastrar ou desativar um professor, fale com o administrador."
        aberto={lista === "professores"}
        aoFechar={fechar}
        chave="professores-ativos"
        buscar={professores}
        vazio="Nenhum professor ativo."
      />
    </div>
  );
}
