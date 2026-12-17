import type { ReactNode } from "react";

type CartaoProps = {
  titulo?: string;
  acao?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Cartao({
  titulo,
  acao,
  children,
  className = "",
}: CartaoProps) {
  return (
    <section className={`rounded-cartao bg-superficie p-6 shadow-suave ${className}`}>
      {(titulo || acao) && (
        <div className="mb-4 flex items-center justify-between gap-4">
          {titulo && <h2 className="text-titulo-cartao text-texto">{titulo}</h2>}
          {acao}
        </div>
      )}
      {children}
    </section>
  );
}
