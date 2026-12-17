import Image from "next/image";
import Link from "next/link";
import { INSTITUICAO } from "@/constants/institucional";

export function Cabecalho() {
  return (
    <header className="sticky top-0 z-40 bg-superficie shadow-suave">
      <nav aria-label="Navegação principal" className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-4">
        <Link href="/" className="flex items-center gap-3 font-bold text-azul-institucional">
          <Image src="/logo-casa-sao-domingos-savio.png" alt="Logo da Casa São Domingos Sávio" width={72} height={54} priority className="h-12 w-auto object-contain" />
          <span>{INSTITUICAO.nome}</span>
        </Link>
        <div className="flex items-center gap-4 text-corpo-sm">
          <a href="#oficinas" className="hidden text-texto-secundario hover:text-texto sm:inline">Oficinas</a>
          <a href="#como-ajudar" className="hidden text-texto-secundario hover:text-texto sm:inline">Como ajudar</a>
          <Link href="/login" className="rounded-botao bg-primaria px-5 py-3 font-bold text-superficie hover:bg-primaria-hover">Entrar</Link>
        </div>
      </nav>
    </header>
  );
}
