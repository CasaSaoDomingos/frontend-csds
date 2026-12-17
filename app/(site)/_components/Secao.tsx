import type { ReactNode } from "react";

type SecaoProps = {
  id: string;
  sobretitulo: string;
  titulo: string;
  children: ReactNode;
};

/** Padrão compartilhado de títulos, largura e espaçamento. */
export function Secao({ id, sobretitulo, titulo, children }: SecaoProps) {
  return (
    <section id={id} className="mx-auto w-full max-w-6xl scroll-mt-24 px-6 py-16">
      <p className="text-corpo-sm font-bold uppercase tracking-wide text-primaria">{sobretitulo}</p>
      <h2 className="mt-2 text-titulo-pagina text-texto">{titulo}</h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}
