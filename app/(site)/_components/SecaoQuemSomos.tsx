import { INSTITUICAO } from "@/constants/institucional";
import { Secao } from "./Secao";

export function SecaoQuemSomos() {
  return (
    <Secao id="quem-somos" sobretitulo="Quem somos" titulo={INSTITUICAO.quemSomosTitulo}>
      <p className="max-w-4xl text-corpo leading-8 text-texto-secundario">{INSTITUICAO.quemSomosTexto}</p>
    </Secao>
  );
}
