"use client";

import { useId, type ComponentProps } from "react";

export type OpcaoSelect = {
  valor: string;
  rotulo: string;
};

type SelectProps = ComponentProps<"select"> & {
  label?: string;
  opcoes: OpcaoSelect[];
  erro?: string;
  placeholder?: string;
};

export function Select({
  label,
  opcoes,
  erro,
  placeholder,
  id,
  className = "",
  ...props
}: SelectProps) {
  const idGerado = useId();
  const idCampo = id ?? idGerado;
  const idErro = `${idCampo}-erro`;

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={idCampo} className="text-corpo-sm font-medium text-texto">
          {label}
        </label>
      )}
      <select
        id={idCampo}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? idErro : undefined}
        className={`rounded-input border-(length:--borda-input) bg-superficie px-3 py-2.5 text-corpo text-texto outline-none focus:border-secundaria focus:ring-4 focus:ring-azul-suave ${
          erro ? "border-perigo" : "border-divisor"
        } ${className}`}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
      {erro && (
        <span id={idErro} className="text-corpo-sm text-perigo">
          {erro}
        </span>
      )}
    </div>
  );
}
