import { QUEM_SOMOS } from "@/constants/institucional";
import { Sobretitulo } from "@/components/ui/Sobretitulo";

export function SecaoQuemSomos() {
  return (
    <section id="quem-somos" className="scroll-mt-20 bg-superficie px-6 py-24 lg:px-20">
      <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-[520px_1fr]">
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
