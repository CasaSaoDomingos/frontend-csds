import { FORMAS_DE_AJUDAR } from "@/constants/institucional";
import { CartaoInformativo } from "./CartaoInformativo";
import { Secao } from "./Secao";

export function SecaoComoAjudar() {
  return (
    <Secao
      id="como-ajudar"
      sobretitulo="Como ajudar"
      titulo="Faça parte dessa história"
      descricao="Toda ajuda faz diferença no dia a dia das crianças."
    >
      <ul className="grid w-full max-w-7xl items-start gap-6 md:grid-cols-3">
        {FORMAS_DE_AJUDAR.map((forma) => (
          <CartaoInformativo key={forma.titulo} {...forma} />
        ))}
      </ul>
    </Secao>
  );
}
