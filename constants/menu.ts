/** Relaciona cada item de navegação aos perfis autorizados e ao ícone do menu. */
import {
    Apple,
    Award,
    BookOpen,
    CalendarDays,
    ChartColumn,
    ClipboardCheck,
    ClipboardList,
    FileText,
    House,
    MessageSquare,
    Percent,
    School,
    ShieldCheck,
    SlidersHorizontal,
    UserCog,
    Users,
    type LucideIcon,
} from "lucide-react";
import { ROTAS } from "@/constants/rotas";
import type { Perfil } from "@/types/usuario";
const todos: Perfil[] = [
    "ADMIN",
    "COORDENADOR",
    "PROFESSOR"
];
const gestao: Perfil[] = [
    "ADMIN",
    "COORDENADOR"
];
export type ItemMenu = {
    titulo: string;
    rota: string;
    perfis: Perfil[];
    icone: LucideIcon;
};
export const ITENS_MENU: ItemMenu[] = [
    {
        titulo: "Painel",
        rota: ROTAS.painel,
        perfis: todos,
        icone: House
    },
    {
        titulo: "Alunos",
        rota: ROTAS.alunos,
        perfis: todos,
        icone: Users
    },
    {
        titulo: "Matrículas",
        rota: ROTAS.matriculas,
        perfis: gestao,
        icone: ClipboardList
    },
    {
        titulo: "Oficinas",
        rota: ROTAS.oficinas,
        perfis: todos,
        icone: BookOpen
    },
    {
        titulo: "Turmas",
        rota: ROTAS.turmas,
        perfis: gestao,
        icone: School
    },
    {
        titulo: "Calendário",
        rota: ROTAS.calendario,
        perfis: todos,
        icone: CalendarDays
    },
    {
        titulo: "Chamada",
        rota: ROTAS.chamada,
        perfis: todos,
        icone: ClipboardCheck
    },
    {
        titulo: "Relatos",
        rota: ROTAS.relatos,
        perfis: todos,
        icone: MessageSquare
    },
    {
        titulo: "Frequência",
        rota: ROTAS.frequencia,
        perfis: gestao,
        icone: Percent
    },
    {
        titulo: "Justificativas",
        rota: ROTAS.justificativas,
        perfis: gestao,
        icone: FileText
    },
    {
        titulo: "Ranking",
        rota: ROTAS.ranking,
        perfis: todos,
        icone: Award
    },
    {
        titulo: "Análise social",
        rota: ROTAS.analiseSocial,
        perfis: gestao,
        icone: ChartColumn
    },
    {
        titulo: "Nutrição",
        rota: ROTAS.nutricao,
        perfis: gestao,
        icone: Apple
    },
    {
        titulo: "Usuários",
        rota: ROTAS.usuarios,
        perfis: ["ADMIN"],
        icone: UserCog
    },
    {
        titulo: "Parametrizações",
        rota: ROTAS.parametrizacoes,
        perfis: gestao,
        icone: SlidersHorizontal
    },
    {
        titulo: "Auditoria",
        rota: ROTAS.auditoria,
        perfis: ["ADMIN"],
        icone: ShieldCheck
    }
];
