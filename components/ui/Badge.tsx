import type { ReactNode } from "react";

type BadgeProps = {
  variante?: "sucesso" | "aviso" | "perigo" | "info" | "neutro";
  children: ReactNode;
};

const estilos = {
  sucesso: "bg-verde-suave text-primaria",
  aviso: "bg-ambar-suave text-marrom-historico",
  perigo: "bg-coral-suave text-perigo",
  info: "bg-azul-suave text-secundaria",
  neutro: "bg-fundo text-texto-secundario",
};

export function Badge({ variante = "neutro", children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-corpo-sm font-bold ${estilos[variante]}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
