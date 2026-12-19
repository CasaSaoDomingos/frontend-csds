import type { AbaixoDoMinimo } from "@/types/ranking";

/**
 * Quem teve chamada na turma mas ainda não entrou no ranking, com quantas avaliações tem.
 * Em ordem alfabética e sem média: a lista explica por que o aluno não aparece, não o classifica.
 */
export function AbaixoDoMinimoLista({ itens, minimo }: { itens: AbaixoDoMinimo[]; minimo: number }) {
  return (
    <details className="mt-4 rounded-input border border-divisor p-3 print:hidden">
      <summary className="cursor-pointer text-corpo-sm font-bold text-texto">
        {itens.length === 1 ? "1 aluno ainda não entrou" : `${itens.length} alunos ainda não entraram`} (menos de{" "}
        {minimo} {minimo === 1 ? "avaliação" : "avaliações"})
      </summary>
      <ul className="mt-3 grid gap-1 text-corpo-sm text-texto sm:grid-cols-2">
        {itens.map((item) => (
          <li key={item.criancaId} className="flex justify-between gap-2 border-b border-divisor py-1 last:border-0">
            <span>{item.nome}</span>
            <span className="shrink-0 text-texto-secundario">
              {item.avaliacoes} de {minimo}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
