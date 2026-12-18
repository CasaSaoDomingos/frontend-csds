"use client";

/** Mostra as rotas permitidas e destaca a página atual. No celular, a lista abre e fecha pelo botão. */
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Emblema } from "@/components/layout/Logo";
import { INSTITUICAO } from "@/constants/institucional";
import { itensDoMenu } from "@/lib/permissoes";
import type { Perfil } from "@/types/usuario";

export function MenuLateral({ perfil }: { perfil: Perfil }) {
  const rotaAtual = usePathname();
  const [aberto, setAberto] = useState(false);

  return (
    <nav
      aria-label="Menu principal"
      // No computador, o menu ocupa a altura toda da janela. Os espaços crescem com a altura
      // (vh), entre um mínimo e um máximo, sem degraus: nunca ficam menores que os do Figma.
      className="flex flex-col gap-4 bg-azul-institucional px-4 py-3 text-superficie md:h-full md:gap-[clamp(1rem,3vh,1.5rem)] md:py-[clamp(1rem,3vh,1.5rem)]"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Emblema className="size-10" />
          <span className="grid gap-0.5 leading-tight">
            <strong>{INSTITUICAO.nome}</strong>
            <span className="text-legenda text-superficie/70">{INSTITUICAO.subtituloLogo}</span>
          </span>
        </div>
        <button
          type="button"
          className="flex size-10 shrink-0 items-center justify-center rounded-botao hover:bg-superficie/10 md:hidden"
          aria-expanded={aberto}
          aria-controls="itens-do-menu"
          onClick={() => setAberto(!aberto)}
        >
          {aberto ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          <span className="sr-only">{aberto ? "Fechar menu" : "Abrir menu"}</span>
        </button>
      </div>

      <ul
        id="itens-do-menu"
        // Se a janela for baixa demais para todos os itens, só a lista rola: a logo fica no topo.
        // O -mx-2/px-2 deixa espaço para o contorno de foco do teclado não ser cortado.
        className={`${aberto ? "flex" : "hidden"} flex-col gap-1 [scrollbar-color:rgb(255_255_255/0.25)_transparent] [scrollbar-width:thin] md:-mx-2 md:flex md:min-h-0 md:flex-1 md:overflow-y-auto md:px-2`}
      >
        {itensDoMenu(perfil).map(({ titulo, rota, icone: Icone }) => {
          const ativo = rotaAtual === rota || rotaAtual.startsWith(rota + "/");
          return (
            <li key={rota}>
              <Link
                href={rota}
                aria-current={ativo ? "page" : undefined}
                onClick={() => setAberto(false)}
                className={`flex items-center gap-3 rounded-botao px-3 py-[clamp(0.625rem,1.4vh,0.75rem)] font-medium transition-colors ${
                  ativo
                    ? "bg-primaria text-superficie"
                    : "text-superficie/80 hover:bg-superficie/10 hover:text-superficie"
                }`}
              >
                <Icone size={20} aria-hidden className="shrink-0" />
                {titulo}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
