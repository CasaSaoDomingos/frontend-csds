import type { ComponentProps, ReactNode } from "react";

type BotaoProps = ComponentProps<"button"> & {
  variante?: "primario" | "contorno" | "fantasma" | "perigo";
  tamanho?: "padrao" | "pequeno" | "grande";
  icone?: ReactNode;
};

const variantes = {
  primario: "bg-primaria text-superficie hover:bg-primaria-hover",
  contorno: "border-[1.5px] border-divisor bg-superficie text-texto hover:bg-fundo",
  fantasma: "text-secundaria hover:underline",
  perigo: "bg-perigo text-superficie",
};

const tamanhos = {
  padrao: "rounded-botao px-4 py-2.5 text-corpo",
  pequeno: "rounded-botao-sm px-3 py-1.5 text-corpo-sm",
  /** 48px de altura, como o "Botão" do Figma nas chamadas do site público. */
  grande: "rounded-botao px-6 py-3 text-corpo",
};

/** As classes do botão, para um link (<Link>) com a mesma aparência. */
export function classesBotao(variante: keyof typeof variantes = "primario", tamanho: keyof typeof tamanhos = "padrao") {
  return `inline-flex items-center justify-center gap-2 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secundaria disabled:opacity-50 ${variantes[variante]} ${tamanhos[tamanho]}`;
}

export function Botao({
  variante = "primario",
  tamanho = "padrao",
  icone,
  type = "button",
  className = "",
  children,
  ...props
}: BotaoProps) {
  return (
    <button
      type={type}
      className={`${classesBotao(variante, tamanho)} ${className}`}
      {...props}
    >
      {icone}
      {children}
    </button>
  );
}
