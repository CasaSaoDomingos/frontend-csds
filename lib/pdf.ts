/**
 * Abre a janela de impressão do navegador para salvar a tela como PDF.
 * O título vira o nome sugerido do arquivo (ex.: "Análise social - 2026.pdf").
 */
export function exportarPdf(nomeArquivo: string) {
  const tituloOriginal = document.title;
  document.title = nomeArquivo;
  window.addEventListener("afterprint", () => (document.title = tituloOriginal), { once: true });
  window.print();
}
