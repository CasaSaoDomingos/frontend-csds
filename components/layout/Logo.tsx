import Image from "next/image";
import { INSTITUICAO } from "@/constants/institucional";

/** Emblema redondo da Casa. Também é o ícone da aba do navegador (metadata em app/layout.tsx). */
export const ARQUIVO_EMBLEMA = "/emblema-casa-sao-domingos-savio.png";

/**
 * Só o emblema, sem o nome. É decorativo (alt vazio) porque o nome da Casa aparece sempre
 * ao lado em texto. O tamanho na tela vem da classe (size-10, size-12...); `tamanho` é a
 * largura pedida da imagem, em px, e deve acompanhar a classe para o emblema não ficar borrado.
 */
export function Emblema({ className = "size-12", tamanho = 48 }: { className?: string; tamanho?: number }) {
  return (
    <Image src={ARQUIVO_EMBLEMA} alt="" width={tamanho} height={tamanho} className={`shrink-0 ${className}`} preload />
  );
}

type LogoProps = {
  /** "claro" sobre fundo branco; "escuro" sobre o azul institucional. */
  fundo?: "claro" | "escuro";
};

/**
 * Logo da Casa (emblema + nome), igual ao componente "Logo" do Figma: emblema de 40px,
 * nome em 16px (marrom histórico no fundo claro, branco no escuro) e o subtítulo em 12px.
 */
export function Logo({ fundo = "claro" }: LogoProps) {
  const escuro = fundo === "escuro";
  return (
    <span className="flex items-center gap-3">
      <Emblema className="size-10" />
      <span className="flex flex-col">
        <span className={`text-corpo font-bold sm:whitespace-nowrap ${escuro ? "text-superficie" : "text-marrom-historico"}`}>{INSTITUICAO.nome}</span>
        <span className={`text-legenda font-semibold whitespace-nowrap ${escuro ? "text-superficie/72" : "text-texto-secundario"}`}>{INSTITUICAO.subtituloLogo}</span>
      </span>
    </span>
  );
}
