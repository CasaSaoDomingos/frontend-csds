
/** Define a estrutura de uma turma e a contagem de crianças. */
export type Turma = {
    id: string;
    nome: string;
    ativa: boolean;
    _count: {
        criancas: number;
    };
};
