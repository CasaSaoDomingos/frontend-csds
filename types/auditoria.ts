
/** Define ou consulta os registros de auditoria e suas alterações. */
export type Alteracao = {
    sensivel?: boolean;
    de?: unknown;
    para?: unknown;
};
export type Auditoria = {
    id: string;
    createdAt: string;
    usuario: {
        id: string;
        nome: string;
    } | null;
    acao: string;
    entidade: string;
    entidadeId: string | null;
    descricao: string | null;
    alteracoes: Record<string, Alteracao> | null;
    /** Nome de cada id que o registro cita (aluno, turma, oficina, professor, aula...). */
    nomes?: Record<string, string>;
};
