import { OFICINAS_INSTITUCIONAIS } from "@/constants/institucional";
import { Secao } from "./Secao";
import { CartaoInformativo } from "./CartaoInformativo";
import { IconeInformativo } from "./IconeInformativo";

export function SecaoOficinas() {
  return (
    <Secao id="oficinas" sobretitulo="Oficinas" titulo="Atividades que despertam talentos">
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {OFICINAS_INSTITUCIONAIS.map((oficina) => (
          <CartaoInformativo key={oficina.titulo} titulo={oficina.titulo} descricao={oficina.descricao} icone={<IconeInformativo nome={oficina.icone} />} />
        ))}
      </ul>
    </Secao>
  );
}
