import { FORMAS_DE_AJUDAR, INSTITUICAO } from "@/constants/institucional";
import { Secao } from "./Secao";
import { CartaoInformativo } from "./CartaoInformativo";
import { IconeInformativo } from "./IconeInformativo";

export function SecaoComoAjudar() {
  return (
    <Secao id="como-ajudar" sobretitulo="Participe" titulo="Como ajudar a Casa">
      <ul className="grid gap-6 md:grid-cols-3">
        {FORMAS_DE_AJUDAR.map((forma) => (
          <CartaoInformativo key={forma.titulo} titulo={forma.titulo} descricao={forma.descricao} icone={<IconeInformativo nome={forma.icone} />} />
        ))}
      </ul>
      <a className="mt-8 inline-block rounded-botao bg-primaria px-6 py-3 font-bold text-superficie hover:bg-primaria-hover" href={INSTITUICAO.whatsapp} target="_blank" rel="noopener noreferrer">Conversar pelo WhatsApp</a>
    </Secao>
  );
}
