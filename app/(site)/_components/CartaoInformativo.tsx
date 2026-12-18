import type { ItemInformativo } from "@/constants/institucional";

/** "Cartão de oficina" do Figma: ícone numa bolha verde, título e descrição. */
export function CartaoInformativo({ titulo, descricao, Icone }: ItemInformativo) {
  return (
    <li className="flex flex-col gap-4 rounded-cartao bg-superficie p-6 shadow-suave">
      <span className="flex size-12 items-center justify-center rounded-botao bg-verde-suave text-verde-esperanca">
        <Icone size={24} aria-hidden />
      </span>
      <h3 className="text-titulo-cartao text-texto">{titulo}</h3>
      <p className="text-corpo text-texto-secundario">{descricao}</p>
    </li>
  );
}
