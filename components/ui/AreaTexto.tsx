"use client";

import { useId, type ComponentProps } from "react";

type AreaTextoProps = ComponentProps<"textarea"> & {
  label?: string;
  ajuda?: string;
  erro?: string;
};

export function AreaTexto({
  label,
  ajuda,
  erro,
  id,
  rows = 3,
  className = "",
  ...props
}: AreaTextoProps) {
  const idGerado = useId();
  const idCampo = id ?? idGerado;
  const idAjuda = `${idCampo}-ajuda`;
  const idErro = `${idCampo}-erro`;
  const descricao = [ajuda && idAjuda, erro && idErro].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={idCampo} className="text-corpo-sm font-medium text-texto">
          {label}
        </label>
      )}
      <textarea
        id={idCampo}
        rows={rows}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao || undefined}
        className={`rounded-input border-(length:--borda-input) bg-superficie px-3 py-2.5 text-corpo text-texto outline-none focus:border-secundaria focus:ring-4 focus:ring-azul-suave ${
          erro ? "border-perigo" : "border-divisor"
        } ${className}`}
        {...props}
      />
      {ajuda && (
        <span id={idAjuda} className="text-corpo-sm text-texto-secundario">
          {ajuda}
        </span>
      )}
      {erro && (
        <span id={idErro} className="text-corpo-sm text-perigo">
          {erro}
        </span>
      )}
    </div>
  );
}
