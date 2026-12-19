"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { classesBotao } from "@/components/ui/Botao";
import { useVoltar, type DestinoVoltar } from "@/hooks/useVoltar";

/**
 * Botão "Voltar" das páginas internas (ficha do aluno, evolução nutricional, chamada...). Fica no
 * topo, acima do título, e diz para onde leva: a página de onde a pessoa veio ou, se ela entrou
 * direto, a página `padrao`.
 */
export function BotaoVoltar({ padrao, fixo }: { padrao: DestinoVoltar; fixo?: boolean }) {
  const { destino, voltar } = useVoltar(padrao, { fixo });

  function aoClicar(evento: MouseEvent<HTMLAnchorElement>) {
    // Ctrl/Cmd + clique ou botão do meio: deixa o navegador abrir em outra aba.
    if (evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();
    voltar();
  }

  return (
    <Link
      href={destino.href}
      onClick={aoClicar}
      className={`self-start justify-self-start print:hidden ${classesBotao("contorno", "pequeno")}`}
    >
      <ArrowLeft size={16} aria-hidden />
      Voltar para {destino.nome}
    </Link>
  );
}
