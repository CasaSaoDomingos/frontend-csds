"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { ITENS_MENU } from "@/constants/menu";
import { ROTAS } from "@/constants/rotas";
import { BotaoVoltar } from "@/components/layout/BotaoVoltar";
import { destinoDoMenu } from "@/hooks/useVoltar";

// Páginas que não têm "Voltar" próprio: as do menu e a aba de alertas da nutrição.
const SEM_VOLTAR_PROPRIO = new Set([
  ...ITENS_MENU.map((item) => item.rota).filter((rota) => rota !== ROTAS.painel),
  "/nutricao/alertas",
]);

/**
 * "Voltar para Painel" nas páginas do menu abertas por um cartão do painel (ex.: Alunos filtrado
 * por "sem turma"). O cartão marca o endereço com `?origem=painel`. Fica no layout para valer em
 * todas essas páginas sem repetir o botão em cada uma.
 */
export function VoltarAoPainel() {
  const caminho = usePathname();
  const origem = useSearchParams().get("origem");
  if (origem !== "painel" || !SEM_VOLTAR_PROPRIO.has(caminho)) return null;
  return (
    <div className="mb-4">
      <BotaoVoltar padrao={destinoDoMenu(ROTAS.painel)} fixo />
    </div>
  );
}
