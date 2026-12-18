import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { CONTATO, INSTITUICAO, LINKS_SITE } from "@/constants/institucional";
import { Logo } from "@/components/layout/Logo";
import { IconeWhatsapp } from "@/components/ui/IconeWhatsapp";
import { Sobretitulo } from "@/components/ui/Sobretitulo";
import { CONTEUDO_SITE } from "./largura";
import { LinkInicio } from "./LinkInicio";

const link = "text-corpo-sm text-superficie hover:underline";

export function Rodape() {
  return (
    <footer className="bg-azul-institucional">
      <div className={`${CONTEUDO_SITE} flex flex-col gap-8 pt-12 pb-10 lg:pt-16`}>
        <div className="flex flex-col justify-between gap-10 lg:flex-row">
          <div className="flex flex-col gap-4">
            <LinkInicio className="self-start">
              <Logo fundo="escuro" />
            </LinkInicio>
            <p className="max-w-90 text-corpo-sm text-superficie/72">{INSTITUICAO.rodape}</p>
          </div>
          <div className="flex flex-wrap gap-x-12 gap-y-10 lg:flex-nowrap xl:gap-x-16">
            <nav aria-label="Navegação do rodapé" className="flex shrink-0 flex-col gap-3">
              <Sobretitulo className="text-superficie/50">Navegação</Sobretitulo>
              {LINKS_SITE.map((item) => (
                <a key={item.href} href={item.href} className={link}>
                  {item.rotulo}
                </a>
              ))}
            </nav>
            <div className="flex shrink-0 flex-col gap-3">
              <Sobretitulo className="text-superficie/50">Equipe</Sobretitulo>
              <Link href="/login" className={link}>
                Entrar no sistema
              </Link>
            </div>
            <div id="contato" className="flex scroll-mt-20 flex-col gap-3">
              <Sobretitulo className="text-superficie/50">Contato</Sobretitulo>
              <address className="flex max-w-64 flex-col gap-3 not-italic">
                <p className="flex gap-2 text-corpo-sm text-superficie">
                  <MapPin size={16} aria-hidden className="mt-0.5 shrink-0 text-superficie/50" />
                  {CONTATO.endereco}
                </p>
                <a href={`tel:+${CONTATO.telefoneInternacional}`} className={`flex items-center gap-2 ${link}`}>
                  <Phone size={16} aria-hidden className="shrink-0 text-superficie/50" />
                  {CONTATO.telefone}
                </a>
                <a
                  href={`https://wa.me/${CONTATO.telefoneInternacional}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 ${link}`}
                >
                  <IconeWhatsapp className="shrink-0 text-superficie/50" />
                  Conversar no WhatsApp
                  <span className="sr-only">(abre em outra aba)</span>
                </a>
              </address>
            </div>
          </div>
        </div>
        <hr className="border-superficie/12" />
        <div className="flex flex-col justify-between gap-2 text-legenda font-semibold text-superficie/50 sm:flex-row">
          <p>
            © 2026 Casa São Domingos Sávio
            <span className="hidden sm:inline"> · </span>
            <span className="block sm:inline">CNPJ {CONTATO.cnpj}</span>
          </p>
          <p>Dados de crianças tratados conforme a LGPD</p>
        </div>
      </div>
    </footer>
  );
}
