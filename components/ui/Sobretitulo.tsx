import type { ReactNode } from "react";

/** Texto pequeno em maiúsculas acima dos títulos ("Sobretítulo" no Figma: 12px, seminegrito, 8% de espaço entre letras). */
export function Sobretitulo({ children, className = "text-verde-esperanca" }: { children: ReactNode; className?: string }) {
  return <p className={`text-legenda font-semibold uppercase tracking-[0.08em] ${className}`}>{children}</p>;
}
