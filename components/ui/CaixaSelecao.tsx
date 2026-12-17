"use client";

import { useId, type ComponentProps } from "react";

type CaixaSelecaoProps = Omit<ComponentProps<"input">, "type"> & {
  label: string;
  ajuda?: string;
};

export function CaixaSelecao({
  label,
  ajuda,
  id,
  className = "",
  ...props
}: CaixaSelecaoProps) {
  const idGerado = useId();
  const idCampo = id ?? idGerado;
  const idAjuda = `${idCampo}-ajuda`;

  return (
    <div className="flex items-start gap-2">
      <input
        type="checkbox"
        id={idCampo}
        aria-describedby={ajuda ? idAjuda : undefined}
        className={`mt-1 size-4 shrink-0 accent-primaria ${className}`}
        {...props}
      />
      <div>
        <label htmlFor={idCampo} className="text-corpo text-texto">
          {label}
        </label>
        {ajuda && (
          <p id={idAjuda} className="text-corpo-sm text-texto-secundario">
            {ajuda}
          </p>
        )}
      </div>
    </div>
  );
}
