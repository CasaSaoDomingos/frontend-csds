import type { ReactNode } from "react";

type CartaoInformativoProps = {
  titulo: string;
  descricao: string;
  icone: ReactNode;
};

/** Cartão reutilizável nas listas de oficinas e apoio. */
export function CartaoInformativo({ titulo, descricao, icone }: CartaoInformativoProps) {
  return (
    <li className="rounded-cartao bg-superficie p-6 shadow-suave">
      <span aria-hidden="true" className="mb-4 inline-flex rounded-cartao bg-verde-suave p-3 text-primaria">{icone}</span>
      <h3 className="text-titulo-cartao text-texto">{titulo}</h3>
      <p className="mt-2 text-corpo text-texto-secundario">{descricao}</p>
    </li>
  );
}
