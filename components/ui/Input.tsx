"use client";

import { useId, type ComponentProps, type ReactNode } from "react";

type InputProps = ComponentProps<"input"> & {
  label?: string;
  erro?: string;
  icone?: ReactNode;
};

export function Input({
  label,
  erro,
  icone,
  id,
  className = "",
  ...props
}: InputProps) {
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
      <div
        className={`flex items-center gap-2 rounded-input border-(length:--borda-input) bg-superficie px-3 focus-within:border-secundaria focus-within:ring-4 focus-within:ring-azul-suave ${
          erro ? "border-perigo" : "border-divisor"
        }`}
      >
        {icone && <span className="text-texto-secundario">{icone}</span>}
        <input
          id={idCampo}
          aria-invalid={erro ? true : undefined}
          aria-describedby={erro ? idErro : undefined}
          className={`w-full bg-transparent py-2.5 text-corpo text-texto outline-none ${className}`}
          {...props}
        />
      </div>
      {erro && (
        <span id={idErro} className="text-corpo-sm text-perigo">
          {erro}
        </span>
      )}
    </div>
  );
}
