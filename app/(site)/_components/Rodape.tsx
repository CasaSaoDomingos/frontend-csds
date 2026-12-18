import Link from "next/link";
import { INSTITUICAO, LINKS_SITE } from "@/constants/institucional";
import { Logo } from "@/components/layout/Logo";
import { Sobretitulo } from "@/components/ui/Sobretitulo";

const link = "text-corpo-sm text-superficie hover:underline";

export function Rodape() {
  return (
    <footer className="bg-azul-institucional px-6 pt-16 pb-10 lg:px-20">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="flex flex-col gap-4">
            <Logo fundo="escuro" />
            <p className="max-w-90 text-corpo-sm text-superficie/70">{INSTITUICAO.rodape}</p>
          </div>
          <div className="flex gap-16">
            <nav aria-label="Navegação do rodapé" className="flex flex-col gap-3">
              <Sobretitulo className="text-superficie/50">Navegação</Sobretitulo>
              {LINKS_SITE.map((item) => (
                <a key={item.href} href={item.href} className={link}>
                  {item.rotulo}
                </a>
              ))}
            </nav>
            <div className="flex flex-col gap-3">
              <Sobretitulo className="text-superficie/50">Equipe</Sobretitulo>
              <Link href="/login" className={link}>
                Entrar no sistema
              </Link>
            </div>
          </div>
        </div>
        <hr className="border-superficie/15" />
        <div className="flex flex-col justify-between gap-2 text-corpo-sm text-superficie/50 sm:flex-row">
          <p>© 2026 Casa São Domingos Sávio</p>
          <p>Dados de crianças tratados conforme a LGPD</p>
        </div>
      </div>
    </footer>
  );
}
