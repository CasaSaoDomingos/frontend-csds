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
};

export function Tabela<T>({ colunas, dados, extrairChave }: TabelaProps<T>) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-corpo-sm">
        <thead className="border-b border-divisor bg-fundo font-bold uppercase tracking-wide text-texto-secundario">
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
            <tr key={extrairChave(item)}>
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
