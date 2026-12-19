type PaginacaoProps = {
  paginaAtual: number;
  totalPaginas: number;
  totalItens: number;
  itensPorPagina: number;
  nomeItens?: string;
  aoMudarPagina: (pagina: number) => void;
};

/** Ex.: atual 1 de 16 → [1, 2, 3, "...", 16] */
function paginasVisiveis(atual: number, total: number): (number | "...")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (atual <= 3) return [1, 2, 3, "...", total];
  if (atual >= total - 2) return [1, "...", total - 2, total - 1, total];
  return [1, "...", atual, "...", total];
}

const estiloBotao =
  "flex size-8 items-center justify-center rounded-botao-sm text-corpo-sm font-bold disabled:opacity-40";

export function Paginacao({
  paginaAtual,
  totalPaginas,
  totalItens,
  itensPorPagina,
  nomeItens = "registros",
  aoMudarPagina,
}: PaginacaoProps) {
  if (totalItens === 0) return null;

  const inicio = (paginaAtual - 1) * itensPorPagina + 1;
  const fim = Math.min(paginaAtual * itensPorPagina, totalItens);

  return (
    <nav aria-label="Paginação" className="mt-4 flex items-center justify-between">
      <span className="text-corpo-sm text-texto-secundario">
        Mostrando {inicio}-{fim} de {totalItens} {nomeItens}
      </span>
      <div className="flex items-center gap-1 print:hidden">
        <button
          type="button"
          aria-label="Página anterior"
          disabled={paginaAtual <= 1}
          onClick={() => aoMudarPagina(paginaAtual - 1)}
          className={`${estiloBotao} border border-divisor text-texto`}
        >
          ‹
        </button>
        {paginasVisiveis(paginaAtual, totalPaginas).map((pagina, indice) =>
          pagina === "..." ? (
            <span key={`reticencias-${indice}`} className="px-1 text-texto-secundario">
              …
            </span>
          ) : (
            <button
              key={pagina}
              type="button"
              aria-current={pagina === paginaAtual ? "page" : undefined}
              onClick={() => aoMudarPagina(pagina)}
              className={`${estiloBotao} ${
                pagina === paginaAtual ? "bg-primaria text-superficie" : "text-texto hover:bg-fundo"
              }`}
            >
              {pagina}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label="Próxima página"
          disabled={paginaAtual >= totalPaginas}
          onClick={() => aoMudarPagina(paginaAtual + 1)}
          className={`${estiloBotao} border border-divisor text-texto`}
        >
          ›
        </button>
      </div>
    </nav>
  );
}
