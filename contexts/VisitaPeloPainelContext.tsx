"use client";

import { createContext, useCallback, useContext, useState, useTransition, type MouseEvent, type ReactNode } from "react";

/**
 * O Next deixa as páginas já visitadas guardadas, com os filtros que a pessoa escolheu: ao voltar,
 * a lista reaparece como estava. Mas um cartão do painel ("Crianças sem turma") precisa abrir a
 * página só com o filtro dele. Por isso, o clique num cartão abre uma visita nova: as páginas são
 * montadas do zero e leem os filtros do endereço.
 */
const VisitaContext = createContext<{ visita: number; novaVisita: () => void }>({
  visita: 0,
  novaVisita: () => {},
});

export function VisitaPeloPainelProvider({ children }: { children: ReactNode }) {
  const [visita, setVisita] = useState(0);
  const [, iniciarTransicao] = useTransition();
  // Na mesma transição da navegação do Link: a página nova já nasce montada do zero, sem piscar
  // a página atual.
  const novaVisita = useCallback(() => iniciarTransicao(() => setVisita((atual) => atual + 1)), []);
  return <VisitaContext.Provider value={{ visita, novaVisita }}>{children}</VisitaContext.Provider>;
}

/** Número da visita atual: muda a cada página aberta por um cartão do painel. */
export const useVisita = () => useContext(VisitaContext).visita;

/** `onClick` dos links do painel. Ctrl/Cmd + clique (nova aba) não mexe nesta aba. */
export function useAbrirPeloPainel() {
  const { novaVisita } = useContext(VisitaContext);
  return (evento: MouseEvent<HTMLElement>) => {
    if (evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    novaVisita();
  };
}
