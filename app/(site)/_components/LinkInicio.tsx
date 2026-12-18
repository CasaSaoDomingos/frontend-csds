"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Link do logo para a página inicial. Se já estiver nela, volta ao início da página
 * (com a rolagem suave do site) e tira a âncora do endereço, como "/#oficinas".
 */
export function LinkInicio({ children, className }: { children: ReactNode; className?: string }) {
  const pathname = usePathname();

  return (
    <Link
      href="/"
      aria-label="Casa São Domingos Sávio, início da página"
      className={className}
      onClick={(evento) => {
        if (pathname !== "/") return;
        evento.preventDefault();
        window.scrollTo({ top: 0 });
        window.history.replaceState(null, "", "/");
      }}
    >
      {children}
    </Link>
  );
}
