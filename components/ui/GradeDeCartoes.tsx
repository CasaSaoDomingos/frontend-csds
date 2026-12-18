import type { ReactNode } from "react";

// Escritas por inteiro para o Tailwind achar as classes no código.
const COLUNAS = {
  3: "sm:grid-cols-[repeat(auto-fit,minmax(max(13rem,calc((100%_-_3rem)/3)),1fr))]",
  4: "sm:grid-cols-[repeat(auto-fit,minmax(max(13rem,calc((100%_-_4.5rem)/4)),1fr))]",
};

type GradeDeCartoesProps = {
  children: ReactNode;
  /** Máximo de cartões por linha em tela larga. */
  maximo?: 3 | 4;
  /** Nome da grade para leitor de tela, quando ela não tem um título visível logo acima. */
  rotulo?: string;
};

/**
 * Grade dos cartões de números (CartaoMetrica), igual em todas as telas.
 * No celular, 2 por linha. Daí para cima, sem colunas fixas: cabem quantos cartões a largura
 * permitir, cada um com pelo menos 13rem, e eles esticam para ocupar a linha, até o `maximo`
 * por linha (o calc desconta os vãos de 1.5rem entre as colunas).
 */
export function GradeDeCartoes({ children, maximo = 4, rotulo }: GradeDeCartoesProps) {
  const Tag = rotulo ? "section" : "div";
  return (
    <Tag aria-label={rotulo} className={`grid grid-cols-2 gap-3 sm:gap-6 ${COLUNAS[maximo]}`}>
      {children}
    </Tag>
  );
}
