"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROTAS } from "@/constants/rotas";

const ABAS = [
  { rotulo: "Medições", rota: ROTAS.nutricao },
  { rotulo: "Alertas", rota: `${ROTAS.nutricao}/alertas` },
];

/** Navegação entre as telas do módulo de nutrição. */
export function AbasNutricao() {
  const rota = usePathname();
  return (
    <nav aria-label="Telas de nutrição" className="flex gap-2 border-b border-divisor print:hidden">
      {ABAS.map((aba) => {
        const ativa = rota === aba.rota;
        return (
          <Link
            key={aba.rota}
            href={aba.rota}
            aria-current={ativa ? "page" : undefined}
            className={`-mb-px border-b-2 px-3 py-2 text-corpo-sm font-medium ${
              ativa ? "border-primaria text-primaria" : "border-transparent text-texto-secundario hover:text-texto"
            }`}
          >
            {aba.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
