
/** Define o contrato de resposta paginada da API. */
export type Paginado<T> = {
    data: T[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
};
