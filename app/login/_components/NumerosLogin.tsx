import { buscarInstitucional } from "@/services/institucional";

/** Indicadores públicos na lateral do login; não requer sessão. */
export async function NumerosLogin() {
  const dados = await buscarInstitucional();
  if (!dados) return null;
  const n = dados.estatisticasGerais;
  const itens = [
    { valor: n.criancasAtendidas, legenda: "Crianças atendidas" },
    { valor: n.oficinasAtivas, legenda: "Oficinas ativas" },
    { valor: n.turmasAtivas, legenda: "Turmas ativas" },
    { valor: n.diasDeAtividadePorSemana, legenda: "Dias por semana" },
  ];
  return (
    <ul className="mt-8 grid grid-cols-2 gap-4">
      {itens.map((item) => (
        <li key={item.legenda} className="rounded-cartao bg-superficie/10 p-4">
          <strong className="block text-titulo-cartao">{item.valor.toLocaleString("pt-BR")}</strong>
          <span className="text-corpo-sm">{item.legenda}</span>
        </li>
      ))}
    </ul>
  );
}
