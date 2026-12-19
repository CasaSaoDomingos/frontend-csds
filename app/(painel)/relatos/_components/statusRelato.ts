import type { StatusRelato } from "@/types/relato";

export function varianteStatus(status: StatusRelato) {
  if (status === "CONTATO_REALIZADO") return "sucesso" as const;
  if (status === "LIDO") return "info" as const;
  return "aviso" as const;
}

export function rotuloStatus(status: StatusRelato) {
  if (status === "CONTATO_REALIZADO") return "Contato realizado";
  if (status === "LIDO") return "Lido";
  return "Novo";
}
