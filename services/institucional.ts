import { cacheLife } from "next/cache";
import type { Institucional } from "@/types/institucional";

/** Busca pública no servidor, sem JWT. Falhas não impedem a Webpage de aparecer. */
export async function buscarInstitucional(): Promise<Institucional | null> {
  "use cache";
  cacheLife("minutes");
  try {
    const base = process.env.NEXT_PUBLIC_API_URL;
    if (!base) return null;
    const resposta = await fetch(`${base.replace(/\/$/, "")}/publico/institucional`, {
      headers: { Accept: "application/json" },
    });
    if (!resposta.ok) return null;
    return (await resposta.json()) as Institucional;
  } catch {
    return null;
  }
}
