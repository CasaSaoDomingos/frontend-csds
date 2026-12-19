"use client";

import { useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ITENS_MENU } from "@/constants/menu";
import { ROTAS } from "@/constants/rotas";
import { assinarHistorico, paginaAnterior } from "@/lib/historicoNavegacao";

/** Página para onde o "Voltar" leva quando a pessoa entrou direto (link colado, recarregou). */
export type DestinoVoltar = { href: string; nome: string };

// Páginas internas, que não estão no menu. O nome completa a frase "Voltar para ...".
const PAGINAS_INTERNAS: [RegExp, string][] = [
  [/^\/alunos\/novo$/, "o cadastro de aluno"],
  [/^\/alunos\/[^/]+\/editar$/, "a edição da ficha"],
  [/^\/alunos\/[^/]+$/, "a ficha do aluno"],
  [/^\/nutricao\/alertas$/, "os alertas nutricionais"],
  [/^\/nutricao\/alunos\/[^/]+$/, "a evolução nutricional"],
  [/^\/oficinas\/[^/]+$/, "a oficina"],
  [/^\/chamada\/[^/]+$/, "a chamada"],
  [/^\/relatos\/[^/]+$/, "o relato"],
];

/** Nome da página do painel para o botão (as do menu usam o título do menu), ou null se não for. */
export function nomeDaPagina(caminho: string): string | null {
  const interna = PAGINAS_INTERNAS.find(([padrao]) => padrao.test(caminho));
  if (interna) return interna[1];
  return ITENS_MENU.find((item) => item.rota === caminho)?.titulo ?? null;
}

/**
 * "Voltar" das páginas internas. Se a pessoa veio de outra página do painel, volta no histórico
 * (a lista anterior reaparece com os mesmos filtros e a mesma rolagem). Se entrou direto, vai
 * para `padrao`, a página "pai".
 * Com `fixo`, o destino é sempre `padrao`: volta no histórico só se a página anterior for ela.
 */
export function useVoltar(padrao: DestinoVoltar, { fixo = false }: { fixo?: boolean } = {}) {
  const router = useRouter();
  const caminho = usePathname();
  // Página anterior no histórico da aba. No servidor (e na hidratação) não há histórico: null.
  const caminhoAnterior = useSyncExternalStore(assinarHistorico, () => paginaAnterior(caminho), () => null);
  // Só conta se for uma página do painel (não o login nem o site, por exemplo).
  const nomeAnterior = caminhoAnterior ? nomeDaPagina(caminhoAnterior) : null;
  const qualquerAnterior = caminhoAnterior && nomeAnterior ? { href: caminhoAnterior, nome: nomeAnterior } : null;
  const anterior = fixo && qualquerAnterior?.href !== padrao.href ? null : qualquerAnterior;

  const destino = anterior ?? padrao;

  function voltar() {
    if (anterior) {
      router.back();
    } else if (fixo) {
      router.push(padrao.href);
    } else {
      // Sem página anterior no painel: troca esta pela "pai", sem deixar um "avançar" estranho.
      router.replace(padrao.href);
    }
  }

  return { destino, veioDeOutraPagina: anterior !== null, voltar };
}

/** Atalho para quando a página "pai" é uma das páginas do menu. */
export const destinoDoMenu = (rota: (typeof ROTAS)[keyof typeof ROTAS]): DestinoVoltar => ({
  href: rota,
  nome: nomeDaPagina(rota) ?? rota,
});
