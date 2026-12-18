import type { ReactNode } from "react";

/** Texto pequeno em maiúsculas acima dos títulos. */
export function Sobretitulo({ children, className = "text-verde-esperanca" }: { children: ReactNode; className?: string }) {
  return <p className={`text-corpo-sm font-bold uppercase tracking-wide ${className}`}>{children}</p>;
}
