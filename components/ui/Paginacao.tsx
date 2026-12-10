import { Botao } from "@/components/ui/Botao";

type PaginacaoProps = {
  paginaAtual: number;
  totalPaginas: number;
  aoMudarPagina: (pagina: number) => void;
};

export function Paginacao({
  paginaAtual,
  totalPaginas,
  aoMudarPagina,
}: PaginacaoProps) {
  if (totalPaginas <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-between">
      <span className="text-corpo-sm text-texto-secundario">
        Página {paginaAtual} de {totalPaginas}
      </span>
      <div className="flex gap-2">
        <Botao
          variante="secundaria"
          disabled={paginaAtual <= 1}
          onClick={() => aoMudarPagina(paginaAtual - 1)}
        >
          Anterior
        </Botao>
        <Botao
          variante="secundaria"
          disabled={paginaAtual >= totalPaginas}
          onClick={() => aoMudarPagina(paginaAtual + 1)}
        >
          Próxima
        </Botao>
      </div>
    </div>
  );
}