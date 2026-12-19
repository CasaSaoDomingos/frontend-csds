import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";
import { ChevronRight } from "lucide-react";

type CartaoMetricaProps = {
  titulo: string;
  valor: string | number;
  icone?: ReactNode;
  cor?: "verde" | "azul" | "ambar" | "coral";
  variacao?: {
    texto: string;
    tendencia: "alta" | "queda" | "neutra";
  };
  /** Cartão clicável que leva a uma página (ex.: a lista filtrada). */
  href?: string;
  /** Sem `href`, o cartão vira um botão que abre algo na tela (ex.: um modal com a lista). Com `href`, roda antes de ir para a página. */
  aoClicar?: (evento: MouseEvent<HTMLElement>) => void;
};

const fundosIcone = {
  verde: "bg-verde-suave text-primaria",
  azul: "bg-azul-suave text-secundaria",
  ambar: "bg-ambar-suave text-marrom-historico",
  coral: "bg-coral-suave text-perigo",
};

const tendencias = {
  alta: { seta: "↗", cor: "text-sucesso" },
  queda: { seta: "↘", cor: "text-perigo" },
  neutra: { seta: "", cor: "text-texto-secundario" },
};

export function CartaoMetrica({
  titulo,
  valor,
  icone,
  cor = "verde",
  variacao,
  href,
  aoClicar,
}: CartaoMetricaProps) {
  const clicavel = Boolean(href || aoClicar);
  // Dentro de uma grade, o cartão ocupa 3 faixas (título, número, variação) compartilhadas com
  // os vizinhos da mesma linha (subgrid): os números ficam alinhados mesmo se um título quebrar
  // a linha ou só um cartão tiver variação. Fora de uma grade, vira uma coluna simples.
  const classes = `@container row-span-3 grid grid-rows-subgrid content-start gap-3 rounded-cartao bg-superficie p-4 text-left shadow-suave sm:p-6${
    clicavel
      ? " cursor-pointer border border-transparent transition hover:border-primaria focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaria"
      : ""
  }`;
  const conteudo = (
    <>
      {/* Em cartão estreito (celular), o ícone vai para cima do título para o texto não ficar espremido. */}
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
        {icone && (
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-full ${fundosIcone[cor]}`}
          >
            {icone}
          </span>
        )}
        <p className="text-corpo-sm font-medium text-texto-secundario">{titulo}</p>
        {clicavel && <ChevronRight size={16} aria-hidden className="ml-auto hidden shrink-0 text-texto-secundario sm:block" />}
      </div>
      {/* Mesmo tamanho do token --text-kpi, mas encolhe com a largura do cartão (cqi) para "25,80 kg" não quebrar. */}
      <p className="text-[length:min(var(--text-kpi),20cqi)] leading-[1.1] font-extrabold text-texto">{valor}</p>
      {variacao && (
        <p className={`text-corpo-sm font-medium ${tendencias[variacao.tendencia].cor}`}>
          {tendencias[variacao.tendencia].seta} {variacao.texto}
        </p>
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} onClick={aoClicar} className={classes} title={`Ver ${titulo.toLowerCase()}`}>
        {conteudo}
      </Link>
    );
  }
  if (aoClicar) {
    return (
      <button type="button" onClick={aoClicar} className={classes} title={`Ver ${titulo.toLowerCase()}`}>
        {conteudo}
      </button>
    );
  }
  return <div className={classes}>{conteudo}</div>;
}
