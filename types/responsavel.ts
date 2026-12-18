/** Responsável cadastrado (contato da família) que pode ser vinculado a uma ou mais crianças. */
export type Responsavel = {
  id: string;
  nome: string;
  celular: string;
  email?: string | null;
  endereco?: string | null;
};

/** Responsável com as crianças vinculadas a ele (GET /responsaveis/:id). */
export type ResponsavelDetalhe = Responsavel & {
  criancas: {
    id: string;
    parentesco: string;
    principal: boolean;
    crianca: { id: string; nome: string; ativo: boolean };
  }[];
};

/** Dados do próprio responsável que a coordenação pode corrigir. Texto vazio apaga o e-mail ou o endereço. */
export type DadosResponsavel = {
  nome?: string;
  celular?: string;
  email?: string;
  endereco?: string;
};

export type Parentesco =
  | "MAE"
  | "PAI"
  | "AVO"
  | "AVOZINHA"
  | "TIO"
  | "TIA"
  | "RESPONSAVEL_LEGAL"
  | "OUTRO";

export type NovoResponsavel = {
  nome: string;
  celular: string;
  email?: string;
};

export type DadosVinculo = {
  parentesco: Parentesco;
  principal?: boolean;
  contatoEmergencia?: boolean;
  autorizadoBuscar?: boolean;
};
