import Link from "next/link";
import { LINKS_SITE } from "@/constants/institucional";
import { classesBotao } from "@/components/ui/Botao";
import { Logo } from "@/components/layout/Logo";

export function Cabecalho() {
  return (
    <header className="sticky top-0 z-40 border-b border-divisor bg-superficie">
      <nav aria-label="Navegação principal" className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-6 lg:px-0">
        <Link href="/" aria-label="Casa São Domingos Sávio, página inicial">
          <Logo />
        </Link>
        <div className="flex items-center gap-8">
          {LINKS_SITE.map((link) => (
            <a key={link.href} href={link.href} className="hidden text-corpo-sm font-medium text-texto hover:text-secundaria md:inline">
              {link.rotulo}
            </a>
          ))}
          <Link href="/login" className={`shrink-0 ${classesBotao()}`}>
            <span className="sm:hidden">Entrar</span>
            <span className="hidden sm:inline">Entrar no sistema</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
