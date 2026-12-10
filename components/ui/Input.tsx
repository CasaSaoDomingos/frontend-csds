import type { ComponentProps } from "react";

type InputProps = ComponentProps<"input"> & {
  label?: string;
  erro?: string;
};

export function Input({ label, erro, id, className = "", ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={id} className="text-corpo-sm font-medium text-texto">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`rounded-input border bg-superficie px-3 py-2 text-corpo text-texto outline-none focus:border-secundaria ${
          erro ? "border-perigo" : "border-divisor"
        } ${className}`}
        {...props}
      />
      {erro && <span className="text-corpo-sm text-perigo">{erro}</span>}
    </div>
  );
}