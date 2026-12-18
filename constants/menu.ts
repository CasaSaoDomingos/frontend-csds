/** Relaciona cada item de navegação aos perfis autorizados. */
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
export const ITENS_MENU = [
    {
        titulo: "Painel",
        rota: ROTAS.painel,
        perfis: todos
    },
    {
        titulo: "Alunos",
        rota: ROTAS.alunos,
        perfis: todos
    },
    {
        titulo: "Oficinas",
        rota: ROTAS.oficinas,
        perfis: todos
    },
    {
        titulo: "Turmas",
        rota: ROTAS.turmas,
        perfis: gestao
    },
    {
        titulo: "Matrículas",
        rota: ROTAS.matriculas,
        perfis: gestao
    },
    {
        titulo: "Calendário",
        rota: ROTAS.calendario,
        perfis: todos
    },
    {
        titulo: "Chamada",
        rota: ROTAS.chamada,
        perfis: todos
    },
    {
        titulo: "Relatos",
        rota: ROTAS.relatos,
        perfis: todos
    },
    {
        titulo: "Frequência",
        rota: ROTAS.frequencia,
        perfis: gestao
    },
    {
        titulo: "Justificativas",
        rota: ROTAS.justificativas,
        perfis: gestao
    },
    {
        titulo: "Ranking",
        rota: ROTAS.ranking,
        perfis: todos
    },
    {
        titulo: "Análise social",
        rota: ROTAS.analiseSocial,
        perfis: gestao
    },
    {
        titulo: "Nutrição",
        rota: ROTAS.nutricao,
        perfis: gestao
    },
    {
        titulo: "Usuários",
        rota: ROTAS.usuarios,
        perfis: ["ADMIN"] as Perfil[]
    },
    {
        titulo: "Parametrizações",
        rota: ROTAS.parametrizacoes,
        perfis: gestao
    },
    {
        titulo: "Auditoria",
        rota: ROTAS.auditoria,
        perfis: ["ADMIN"] as Perfil[]
    }
];
