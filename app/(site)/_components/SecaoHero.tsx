import { INSTITUICAO } from "@/constants/institucional";

export function SecaoHero() {
  return (
    <section className="bg-azul-institucional text-superficie">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <p className="text-corpo-sm font-bold uppercase tracking-wide text-verde-vitalidade">{INSTITUICAO.nome}</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">{INSTITUICAO.chamada}</h1>
          <p className="mt-6 max-w-xl text-corpo leading-7">{INSTITUICAO.descricao}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#oficinas" className="rounded-botao bg-primaria px-6 py-3 font-bold text-superficie hover:bg-primaria-hover">Conheça as oficinas</a>
            <a href="#como-ajudar" className="rounded-botao border border-superficie px-6 py-3 font-bold text-superficie hover:bg-azul-sereno">Como ajudar</a>
          </div>
        </div>
        <div className="flex min-h-64 items-center justify-center rounded-cartao bg-azul-suave p-8 text-center font-bold text-azul-institucional">
          Foto das crianças nas oficinas
        </div>
      </div>
    </section>
  );
}
