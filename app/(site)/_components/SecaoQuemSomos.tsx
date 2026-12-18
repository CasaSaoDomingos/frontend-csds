import { QUEM_SOMOS } from "@/constants/institucional";
import { Sobretitulo } from "@/components/ui/Sobretitulo";
import { CONTEUDO_SITE, FAIXA_SITE } from "./largura";

export function SecaoQuemSomos() {
  return (
    <section id="quem-somos" className="scroll-mt-20 bg-superficie">
      <div className={`${CONTEUDO_SITE} ${FAIXA_SITE} grid gap-6 lg:grid-cols-[2fr_3fr] lg:gap-16 xl:grid-cols-[32.5rem_1fr]`}>
        <div className="flex flex-col gap-3">
          <Sobretitulo>Quem somos</Sobretitulo>
          <h2 className="text-titulo-pagina text-texto">{QUEM_SOMOS.titulo}</h2>
        </div>
        <div className="flex flex-col gap-4 lg:pt-8">
          {QUEM_SOMOS.paragrafos.map((paragrafo) => (
            <p key={paragrafo} className="text-corpo text-texto-secundario">
              {paragrafo}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
