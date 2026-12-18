import Image from "next/image";
import { INSTITUICAO } from "@/constants/institucional";

type LogoProps = {
  /** "claro" sobre fundo branco; "escuro" sobre o azul institucional. */
  fundo?: "claro" | "escuro";
};

/** Logo da Casa (emblema + nome), igual ao componente "Logo" do Figma. */
export function Logo({ fundo = "claro" }: LogoProps) {
  const escuro = fundo === "escuro";
  return (
    <span className="flex items-center gap-3">
      <Image src="/emblema-casa-sao-domingos-savio.png" alt="" width={48} height={48} className="size-12 shrink-0" priority />
      <span className="flex flex-col">
        <span className={`text-corpo font-bold sm:whitespace-nowrap sm:text-titulo-cartao ${escuro ? "text-superficie" : "text-texto"}`}>{INSTITUICAO.nome}</span>
        <span className={`hidden text-corpo-sm sm:block ${escuro ? "text-superficie/70" : "text-texto-secundario"}`}>{INSTITUICAO.subtituloLogo}</span>
      </span>
    </span>
  );
}
