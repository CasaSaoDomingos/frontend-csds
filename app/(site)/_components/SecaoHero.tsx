import Image from "next/image";
import { Heart } from "lucide-react";
import { INSTITUICAO } from "@/constants/institucional";
import { classesBotao } from "@/components/ui/Botao";
import { Sobretitulo } from "@/components/ui/Sobretitulo";
import { CONTEUDO_SITE, FAIXA_SITE } from "./largura";

/**
 * Foto provisória do banco gratuito Unsplash (licença Unsplash), de Bárbara Fróes:
 * https://unsplash.com/photos/Yhsdub0hV1A. Não é uma criança da Casa; trocar por uma foto
 * das oficinas autorizada pelas famílias (LGPD).
 */
const FOTO_HERO = "https://images.unsplash.com/photo-1609174112693-52fdcebffd89?auto=format&fit=crop&w=1120&h=880&q=80";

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
        <div className="relative aspect-14/11 w-full overflow-hidden rounded-cartao bg-azul-suave">
          <Image
            src={FOTO_HERO}
            alt="Menina de costas pintando em um ateliê cheio de tintas e pincéis"
            fill
            sizes="(min-width: 1280px) 560px, (min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            preload
          />
        </div>
      </div>
    </section>
  );
}
