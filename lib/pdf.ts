/**
 * Abre a janela de impressão do navegador para salvar como PDF.
 * O nome vira o nome sugerido do arquivo (ex.: "Análise social - 2026.pdf").
 *
 * Sem `secao`, imprime a tela inteira. Com `secao`, imprime só esse elemento: ele e os
 * elementos que o contêm ficam marcados durante a impressão, e o CSS de `globals.css`
 * esconde todo o resto.
 */
export function exportarPdf(nomeArquivo: string, secao?: Element | null) {
  const tituloOriginal = document.title;
  document.title = nomeArquivo;

  const caminho: Element[] = [];
  if (secao) {
    secao.setAttribute("data-imprimindo", "");
    for (let pai = secao.parentElement; pai && pai !== document.body; pai = pai.parentElement) {
      pai.setAttribute("data-imprimir-caminho", "");
      caminho.push(pai);
    }
    document.body.classList.add("imprimindo-secao");
  }

  window.addEventListener(
    "afterprint",
    () => {
      document.title = tituloOriginal;
      secao?.removeAttribute("data-imprimindo");
      caminho.forEach((pai) => pai.removeAttribute("data-imprimir-caminho"));
      document.body.classList.remove("imprimindo-secao");
    },
    { once: true },
  );
  window.print();
}
