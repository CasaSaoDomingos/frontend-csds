import Image from "next/image";
import { INSTITUICAO } from "@/constants/institucional";

/** Emblema redondo da Casa. Também é o ícone da aba do navegador (metadata em app/layout.tsx). */
export const ARQUIVO_EMBLEMA = "/emblema-casa-sao-domingos-savio.png";

/**
 * Só o emblema, sem o nome. É decorativo (alt vazio) porque o nome da Casa aparece sempre
 * ao lado em texto. O tamanho na tela vem da classe (size-10, size-12...).
 */
export function Emblema({ className = "size-12" }: { className?: string }) {
  return <Image src={ARQUIVO_EMBLEMA} alt="" width={48} height={48} className={`shrink-0 ${className}`} preload />;
}

type LogoProps = {
  /** "claro" sobre fundo branco; "escuro" sobre o azul institucional. */
  fundo?: "claro" | "escuro";
};

/** Logo da Casa (emblema + nome), igual ao componente "Logo" do Figma. */
export function Logo({ fundo = "claro" }: LogoProps) {
  const escuro = fundo === "escuro";
  return (
    <span className="flex items-center gap-3">
      <Emblema />
      <span className="flex flex-col">
        <span className={`text-corpo font-bold sm:whitespace-nowrap sm:text-titulo-cartao ${escuro ? "text-superficie" : "text-texto"}`}>{INSTITUICAO.nome}</span>
        <span className={`hidden text-corpo-sm sm:block ${escuro ? "text-superficie/70" : "text-texto-secundario"}`}>{INSTITUICAO.subtituloLogo}</span>
      </span>
    </span>
  );
}
