"use client";

import type { ReactNode } from "react";
import { FileDown } from "lucide-react";
import { exportarPdf } from "@/lib/pdf";
import { Botao } from "@/components/ui/Botao";

type SecaoPdfProps = {
  /** Título no topo do PDF desta seção (não aparece na tela nem no PDF da página inteira). */
  titulo: string;
  /** Linha abaixo do título: filtros, data dos dados... */
  detalhe?: string;
  children: ReactNode;
  className?: string;
};

/** Parte da tela que pode virar um PDF sozinha, pelo `BotaoPdf` que estiver dentro dela. */
export function SecaoPdf({ titulo, detalhe, children, className = "" }: SecaoPdfProps) {
  return (
    <div data-secao-pdf className={className}>
      <div className="cabecalho-secao-pdf mb-4">
        <p className="text-titulo-pagina text-texto">{titulo}</p>
        {detalhe && <p className="text-corpo-sm text-texto-secundario">{detalhe}</p>}
      </div>
      {children}
    </div>
  );
}

type BotaoPdfProps = {
  /** Nome sugerido do arquivo, sem ".pdf". */
  nomeArquivo: string;
  /** O que vai no PDF, para leitores de tela: "Exportar <descricao> em PDF". */
  descricao: string;
};

/** Exporta a `SecaoPdf` mais próxima. Não aparece no papel. */
export function BotaoPdf({ nomeArquivo, descricao }: BotaoPdfProps) {
  return (
    <Botao
      variante="contorno"
      tamanho="pequeno"
      className="shrink-0 print:hidden"
      icone={<FileDown size={16} aria-hidden />}
      aria-label={`Exportar ${descricao} em PDF`}
      title={`Exportar ${descricao} em PDF`}
      onClick={(e) => exportarPdf(nomeArquivo, e.currentTarget.closest("[data-secao-pdf]"))}
    >
      PDF
    </Botao>
  );
}
