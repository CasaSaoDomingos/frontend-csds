import { Heart } from "lucide-react";
import { INSTITUICAO } from "@/constants/institucional";
import { classesBotao } from "@/components/ui/Botao";
import { Sobretitulo } from "@/components/ui/Sobretitulo";
import { IlustracaoHero } from "./IlustracaoHero";
import { CONTEUDO_SITE, FAIXA_SITE } from "./largura";

export function SecaoHero() {
  return (
    <section className="bg-fundo">
      <div className={`${CONTEUDO_SITE} ${FAIXA_SITE} grid items-center gap-10 lg:grid-cols-2 lg:gap-16 xl:grid-cols-[1fr_35rem]`}>
        <div className="flex flex-col items-start gap-6">
          <Sobretitulo>{INSTITUICAO.nome}</Sobretitulo>
          <h1 className="max-w-150 text-display text-texto">{INSTITUICAO.chamada}</h1>
          <p className="max-w-130 text-corpo text-texto-secundario">{INSTITUICAO.descricao}</p>
          <div className="flex flex-wrap items-start gap-3 pt-2">
            <a href="#oficinas" className={classesBotao("primario", "grande")}>
              Conheça as oficinas
            </a>
            <a href="#como-ajudar" className={classesBotao("contorno", "grande")}>
              <Heart size={20} aria-hidden />
              Como ajudar
            </a>
          </div>
        </div>
        {/* Ilustração provisória: só usar foto das crianças com autorização das famílias (LGPD). */}
        <div className="overflow-hidden rounded-cartao">
          <IlustracaoHero />
        </div>
      </div>
    </section>
  );
}
