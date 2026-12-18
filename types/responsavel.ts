/** Responsável cadastrado (contato da família) que pode ser vinculado a uma ou mais crianças. */
export type Responsavel = {
  id: string;
  nome: string;
  celular: string;
  email?: string | null;
  endereco?: string | null;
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
