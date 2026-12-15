"use client";

/** Mostra as rotas permitidas e destaca a página atual. */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { itensDoMenu } from "@/lib/permissoes";
import type { Perfil } from "@/types/usuario";
export function MenuLateral({ perfil }: {
    perfil: Perfil;
}) {
    const rota = usePathname();
    return <nav className="bg-azul-institucional text-superficie p-4 flex flex-col gap-2">
      <strong>Casa São Domingos Sávio</strong>
      {itensDoMenu(perfil).map(item => <Link
          key={item.rota}
          href={item.rota}
          className={`p-2 rounded-botao ${rota === item.rota ? "bg-primaria" : ""}`}
        >
        {item.titulo}
      </Link>)}
    </nav>;
}
