import Link from "next/link";
import { LINKS_SITE } from "@/constants/institucional";
import { classesBotao } from "@/components/ui/Botao";
import { Logo } from "@/components/layout/Logo";
import { CONTEUDO_SITE } from "./largura";

export function Cabecalho() {
  return (
    <header className="sticky top-0 z-40 h-20 border-b border-divisor bg-superficie">
      <nav aria-label="Navegação principal" className={`${CONTEUDO_SITE} flex h-full items-center justify-between gap-6`}>
        <Link href="/" aria-label="Casa São Domingos Sávio, página inicial">
          <Logo />
        </Link>
        <div className="flex items-center gap-8">
          {LINKS_SITE.map((link) => (
            <a key={link.href} href={link.href} className="hidden text-corpo-sm font-medium text-texto hover:text-secundaria md:inline">
              {link.rotulo}
            </a>
          ))}
          <Link href="/login" className={`shrink-0 ${classesBotao("primario", "grande")}`}>
            <span className="sm:hidden">Entrar</span>
            <span className="hidden sm:inline">Entrar no sistema</span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
