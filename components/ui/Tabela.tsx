import type { ReactNode } from "react";

export type ColunaTabela<T> = {
  chave: string;
  cabecalho: string;
  renderizar: (item: T) => ReactNode;
};

type TabelaProps<T> = {
  colunas: ColunaTabela<T>[];
  dados: T[];
  extrairChave: (item: T) => string;
  aoClicarLinha?: (item: T) => void;
};

export function Tabela<T>({
  colunas,
  dados,
  extrairChave,
  aoClicarLinha,
}: TabelaProps<T>) {
  return (
    <div className="overflow-x-auto rounded-cartao bg-superficie shadow-suave">
      <table className="w-full text-left text-corpo-sm">
        <thead className="border-b border-divisor bg-fundo font-bold text-texto">
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna.chave} className="px-4 py-3">
                {coluna.cabecalho}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-divisor">
          {dados.map((item) => (
            <tr
              key={extrairChave(item)}
              onClick={aoClicarLinha ? () => aoClicarLinha(item) : undefined}
              className={aoClicarLinha ? "cursor-pointer hover:bg-azul-suave" : ""}
            >
              {colunas.map((coluna) => (
                <td key={coluna.chave} className="px-4 py-3 text-texto">
                  {coluna.renderizar(item)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}