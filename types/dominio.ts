
/** Define os dados de escolaridade e tipos de moradia. */
export type Dominio = {
    id: string;
    nome: string;
    ordem?: number;
    baixa?: boolean;
    precaria?: boolean;
};
export type Dominios = {
    escolaridades: Dominio[];
    tiposMoradia: Dominio[];
    restricoesAlimentares?: { id: string; nome: string }[];
};
