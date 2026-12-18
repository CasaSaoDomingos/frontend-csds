import { Heart, Image as IconeImagem } from "lucide-react";
import { INSTITUICAO } from "@/constants/institucional";
import { classesBotao } from "@/components/ui/Botao";
import { Sobretitulo } from "@/components/ui/Sobretitulo";

export function SecaoHero() {
  return (
    <section className="bg-fundo px-6 pt-24 pb-16 lg:px-20">
      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[1fr_560px]">
        <div className="flex flex-col gap-6">
          <Sobretitulo>{INSTITUICAO.nome}</Sobretitulo>
          <h1 className="max-w-150 text-display text-texto">{INSTITUICAO.chamada}</h1>
          <p className="max-w-130 text-corpo text-texto-secundario">{INSTITUICAO.descricao}</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a href="#oficinas" className={classesBotao()}>
              Conheça as oficinas
            </a>
            <a href="#como-ajudar" className={classesBotao("contorno")}>
              <Heart size={20} aria-hidden />
              Como ajudar
            </a>
          </div>
        </div>
        {/* Espaço da foto: só com fotos autorizadas pelas famílias (LGPD). */}
        <div className="flex h-110 flex-col items-center justify-center gap-3 rounded-cartao bg-azul-suave text-azul-sereno">
          <IconeImagem size={48} aria-hidden />
          <p className="text-corpo-sm">Foto das crianças nas oficinas</p>
        </div>
      </div>
    </section>
  );
}
