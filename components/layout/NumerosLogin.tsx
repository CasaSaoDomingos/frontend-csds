import { buscarInstitucional } from "@/services/institucional";

/** Números públicos no painel do login (vêm da API, sem login). */
export async function NumerosLogin() {
  const dados = await buscarInstitucional();
  if (!dados) return null;
  const n = dados.estatisticasGerais;
  const itens = [
    { valor: n.criancasAtendidas, rotulo: "alunos atendidos" },
    { valor: n.oficinasAtivas, rotulo: "oficinas" },
    { valor: n.turmasAtivas, rotulo: "turmas" },
  ];
  return (
    <ul className="flex gap-10 pt-4">
      {itens.map((item) => (
        <li key={item.rotulo} className="flex flex-col gap-0.5">
          <span className="text-titulo-pagina text-superficie">{item.valor.toLocaleString("pt-BR")}</span>
          <span className="text-corpo-sm text-superficie/70">{item.rotulo}</span>
        </li>
      ))}
    </ul>
  );
}
