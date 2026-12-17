import { buscarInstitucional } from "@/services/institucional";

/** Componente servidor: só exibe números efetivamente retornados pela API. */
export async function SecaoNumeros() {
  const dados = await buscarInstitucional();
  if (!dados) return null;
  const numeros = dados.estatisticasGerais;
  const itens = [
    { valor: numeros.criancasAtendidas, rotulo: "crianças e adolescentes atendidos" },
    { valor: numeros.oficinasAtivas, rotulo: "oficinas ativas" },
    { valor: numeros.turmasAtivas, rotulo: "turmas ativas" },
    { valor: numeros.diasDeAtividadePorSemana, rotulo: "dias de atividades por semana" },
  ];
  return (
    <section aria-label="Indicadores institucionais" className="bg-fundo py-8">
      <ul className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-6 px-6 md:grid-cols-4">
        {itens.map((item) => (
          <li key={item.rotulo} className="rounded-cartao bg-superficie p-6 text-center shadow-suave">
            <p className="text-kpi font-extrabold text-azul-institucional">{item.valor.toLocaleString("pt-BR")}</p>
            <p className="mt-1 text-corpo-sm text-texto-secundario">{item.rotulo}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
