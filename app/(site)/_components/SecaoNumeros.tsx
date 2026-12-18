import { buscarInstitucional } from "@/services/institucional";

/** Componente servidor: os números vêm da API; se ela não responder, a faixa não aparece. */
export async function SecaoNumeros() {
  const dados = await buscarInstitucional();
  if (!dados) return null;
  const numeros = dados.estatisticasGerais;
  const itens = [
    { valor: numeros.criancasAtendidas, rotulo: "crianças e adolescentes atendidos" },
    { valor: numeros.oficinasAtivas, rotulo: "oficinas toda semana" },
    { valor: numeros.turmasAtivas, rotulo: "turmas ativas" },
    { valor: numeros.diasDeAtividadePorSemana, rotulo: "dias de atividades por semana" },
  ];
  return (
    <section aria-label="A Casa em números" className="bg-fundo px-6 pb-24 lg:px-20">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-8 rounded-cartao bg-superficie px-12 py-8 shadow-suave md:flex md:justify-between">
        {itens.map((item) => (
          <li key={item.rotulo} className="flex flex-col gap-1">
            <span className="text-kpi text-texto">{item.valor.toLocaleString("pt-BR")}</span>
            <span className="text-corpo-sm text-texto-secundario">{item.rotulo}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
