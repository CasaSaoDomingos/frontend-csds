/**
 * Lê o histórico desta aba pela Navigation API do navegador (`window.navigation`), para o botão
 * "Voltar" saber de onde a pessoa veio. Navegador sem essa API: o botão leva para a página "pai".
 */
type EntradaHistorico = { key: string; index: number; url: string | null };
type Navegacao = EventTarget & { currentEntry: EntradaHistorico | null; entries(): EntradaHistorico[] };

function navegacao(): Navegacao | null {
  if (typeof window === "undefined" || !("navigation" in window)) return null;
  return (window as unknown as { navigation: Navegacao }).navigation;
}

/** Caminho (sem a busca) de uma entrada do histórico, se for deste site. */
function caminhoDaEntrada(entrada: EntradaHistorico | undefined): string | null {
  if (!entrada?.url) return null;
  const url = new URL(entrada.url);
  return url.origin === window.location.origin ? url.pathname : null;
}

/** Para o `useSyncExternalStore`: avisa quando a entrada atual do histórico muda. */
export function assinarHistorico(aviso: () => void) {
  const nav = navegacao();
  // O Next grava o histórico dentro de um useInsertionEffect, e o evento chega ali mesmo, onde o
  // React não aceita atualizações: o aviso espera esse trecho terminar.
  const avisoAdiado = () => queueMicrotask(aviso);
  nav?.addEventListener("currententrychange", avisoAdiado);
  return () => nav?.removeEventListener("currententrychange", avisoAdiado);
}

/** Página que fica antes de `caminhoAtual` no histórico desta aba, ou null se não houver. */
export function paginaAnterior(caminhoAtual: string): string | null {
  const nav = navegacao();
  const atual = nav?.currentEntry;
  if (!nav || !atual) return null;
  // No meio de uma troca de página o histórico ainda aponta para a página que está saindo: ela é
  // a anterior. Logo depois chega o "currententrychange" e o cálculo abaixo vale.
  const caminhoDaAtual = caminhoDaEntrada(atual);
  if (caminhoDaAtual !== caminhoAtual) return caminhoDaAtual;
  return caminhoDaEntrada(nav.entries()[atual.index - 1]);
}
