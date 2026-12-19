export type ItemGrafico = {
  rotulo: string;
  /** Identifica a barra quando o rótulo pode repetir (ex.: duas medições no mesmo dia). Padrão: o rótulo. */
  chave?: string;
  quantidade: number;
  /** Texto mostrado no lugar da quantidade (ex.: "32,5 kg"). */
  valorFormatado?: string;
  /** Já vem calculado pela API (uma casa decimal). */
  percentual?: number;
};

type GraficoBarrasProps = {
  itens: ItemGrafico[];
  cor?: "grafico-1" | "grafico-2";
};

const cores = {
  "grafico-1": "bg-grafico-1",
  "grafico-2": "bg-grafico-2",
};

/** Barras horizontais feitas com CSS: a maior ocupa a largura toda e as outras ficam proporcionais. */
export function GraficoBarras({ itens, cor = "grafico-1" }: GraficoBarrasProps) {
  const maior = Math.max(...itens.map((item) => item.quantidade), 1);

  return (
    <ul className="flex flex-col gap-3">
      {itens.map((item) => (
        <li key={item.chave ?? item.rotulo} className="flex flex-col gap-1">
          <div className="flex justify-between gap-4 text-corpo-sm">
            <span className="text-texto">{item.rotulo}</span>
            <span className="font-bold text-texto">
              {item.valorFormatado ?? item.quantidade}
              {item.percentual !== undefined && (
                <span className="font-regular text-texto-secundario">
                  {" "}
                  ({item.percentual.toLocaleString("pt-BR")}%)
                </span>
              )}
            </span>
          </div>
          <div className="h-2.5 rounded-botao-sm bg-fundo">
            <div
              className={`h-full rounded-botao-sm ${cores[cor]}`}
              style={{ width: `${(item.quantidade / maior) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
