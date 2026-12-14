
/** Define os perfis e os dados do usuário autenticado. */
export type Perfil = "ADMIN" | "COORDENADOR" | "PROFESSOR";
export type Usuario = {
    id: string;
    nome: string;
    email: string;
    telefone: string | null;
    role: Perfil;
    ativo: boolean;
    ultimoLoginEm: string | null;
};
