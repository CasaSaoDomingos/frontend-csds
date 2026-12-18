import type { ReactNode } from "react";
import { Sobretitulo } from "@/components/ui/Sobretitulo";
import { CONTEUDO_SITE, FAIXA_SITE } from "./largura";

type SecaoProps = {
  id: string;
  sobretitulo: string;
  titulo: string;
  descricao?: string;
  /** Fundo da faixa: cinza (fundo) ou branco (superfície), alternando como no Figma. */
  fundo?: "fundo" | "superficie";
  children: ReactNode;
};

/** Seção centralizada: sobretítulo, título, descrição e o conteúdo abaixo. */
export function Secao({ id, sobretitulo, titulo, descricao, fundo = "superficie", children }: SecaoProps) {
  return (
    <section id={id} className={`scroll-mt-20 ${fundo === "fundo" ? "bg-fundo" : "bg-superficie"}`}>
      <div className={`${CONTEUDO_SITE} ${FAIXA_SITE} flex flex-col items-center gap-12`}>
        <div className="flex flex-col items-center gap-3 text-center">
          <Sobretitulo>{sobretitulo}</Sobretitulo>
          <h2 className="text-titulo-pagina text-texto">{titulo}</h2>
          {descricao && <p className="max-w-160 text-corpo text-texto-secundario">{descricao}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}
