import { OFICINAS_SITE } from "@/constants/institucional";
import { CartaoInformativo } from "./CartaoInformativo";
import { Secao } from "./Secao";

export function SecaoOficinas() {
  return (
    <Secao
      id="oficinas"
      fundo="fundo"
      sobretitulo="Oficinas"
      titulo="Atividades que despertam talentos"
      descricao="Durante a semana, as crianças participam de oficinas escolhidas com a família e a coordenação."
    >
      <ul className="grid w-full max-w-7xl items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
        {OFICINAS_SITE.map((oficina) => (
          <CartaoInformativo key={oficina.titulo} {...oficina} />
        ))}
      </ul>
    </Secao>
  );
}
