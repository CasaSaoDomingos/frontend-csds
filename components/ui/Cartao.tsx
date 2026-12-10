import type { ReactNode } from "react";

type CartaoProps = {
  titulo?: string;
  children: ReactNode;
  className?: string;
};

export function Cartao({ titulo, children, className = "" }: CartaoProps) {
  return (
    <section className={`rounded-cartao bg-superficie p-6 shadow-suave ${className}`}>
      {titulo && <h2 className="mb-4 text-titulo-cartao text-texto">{titulo}</h2>}
      {children}
    </section>
  );
}