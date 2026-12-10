import type { ComponentProps } from "react";

type BotaoProps = ComponentProps<"button"> & {
  variante?: "primaria" | "secundaria" | "perigo";
};

const estilos = {
  primaria: "bg-primaria text-white hover:bg-primaria-hover",
  secundaria: "bg-secundaria text-white hover:bg-secundaria-hover",
  perigo: "bg-perigo text-white",
};

export function Botao({
  variante = "primaria",
  className = "",
  ...props
}: BotaoProps) {
  return (
    <button
      className={`rounded-botao px-4 py-2 font-bold disabled:opacity-50 ${estilos[variante]} ${className}`}
      {...props}
    />
  );
}