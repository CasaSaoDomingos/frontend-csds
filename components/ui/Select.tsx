import type { ComponentProps } from "react";

export type OpcaoSelect = {
  valor: string;
  rotulo: string;
};

type SelectProps = ComponentProps<"select"> & {
  label?: string;
  opcoes: OpcaoSelect[];
  erro?: string;
};

export function Select({
  label,
  opcoes,
  erro,
  id,
  className = "",
  ...props
}: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-corpo-sm font-medium text-texto">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`rounded-input border bg-superficie px-3 py-2 text-corpo text-texto outline-none focus:border-secundaria ${
          erro ? "border-perigo" : "border-divisor"
        } ${className}`}
        {...props}
      >
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
      {erro && <span className="text-corpo-sm text-perigo">{erro}</span>}
    </div>
  );
}