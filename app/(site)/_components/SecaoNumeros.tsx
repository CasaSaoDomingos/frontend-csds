import { buscarInstitucional } from "@/services/institucional";
import { CONTEUDO_SITE } from "./largura";

/** Componente servidor: os números vêm da API; se ela não responder, a faixa não aparece. */
export async function SecaoNumeros() {
  const dados = await buscarInstitucional();
  if (!dados) return null;
  const numeros = dados.estatisticasGerais;
  const itens = [
    { valor: numeros.criancasAtendidas, rotulo: "crianças e adolescentes atendidos" },
    { valor: numeros.oficinasAtivas, rotulo: "oficinas toda semana" },
    { valor: numeros.turmasAtivas, rotulo: "turmas: manhã e tarde" },
    { valor: numeros.diasDeAtividadePorSemana, rotulo: "dias de atividades por semana" },
  ];
  return (
    <section aria-label="A Casa em números" className="bg-fundo">
      <div className={`${CONTEUDO_SITE} pb-12 lg:pb-16`}>
        <ul className="grid grid-cols-2 gap-6 rounded-cartao bg-superficie p-6 shadow-suave sm:gap-8 sm:px-12 sm:py-8 md:flex md:justify-between">
          {itens.map((item) => (
            <li key={item.rotulo} className="flex flex-col gap-1">
              <span className="text-kpi text-texto">{item.valor.toLocaleString("pt-BR")}</span>
              <span className="text-corpo-sm text-texto-secundario">{item.rotulo}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
