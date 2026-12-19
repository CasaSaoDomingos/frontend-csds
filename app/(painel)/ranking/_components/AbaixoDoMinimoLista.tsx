import type { AbaixoDoMinimo } from "@/types/ranking";

/**
 * Quem teve chamada na turma mas ainda não entrou no ranking, com quantas avaliações tem.
 * Em ordem alfabética e sem média: a lista explica por que o aluno não aparece, não o classifica.
 */
export function AbaixoDoMinimoLista({ itens, minimo }: { itens: AbaixoDoMinimo[]; minimo: number }) {
  // Com mínimo de 1 (ranking de um dia), quem está aqui teve chamada mas não recebeu estrelas.
  const resumo =
    minimo === 1
      ? itens.length === 1
        ? "1 aluno teve chamada, mas ficou sem estrelas"
        : `${itens.length} alunos tiveram chamada, mas ficaram sem estrelas`
      : `${itens.length === 1 ? "1 aluno ainda não entrou" : `${itens.length} alunos ainda não entraram`} (menos de ${minimo} avaliações)`;
  return (
    <details className="mt-4 rounded-input border border-divisor p-3 print:hidden">
      <summary className="cursor-pointer text-corpo-sm font-bold text-texto">{resumo}</summary>
      <ul className="mt-3 grid gap-1 text-corpo-sm text-texto sm:grid-cols-2">
        {itens.map((item) => (
          <li key={item.criancaId} className="flex justify-between gap-2 border-b border-divisor py-1 last:border-0">
            <span>{item.nome}</span>
            <span className="shrink-0 text-texto-secundario">
              {minimo === 1 ? "sem estrelas" : `${item.avaliacoes} de ${minimo}`}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
