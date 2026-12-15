"use client";

/** Impede a renderização de conteúdo para perfis não autorizados. */
import type { ReactNode } from "react";
import type { Perfil } from "@/types/usuario";
import { useSessao } from "@/contexts/SessaoContext";
import { podeAcessar } from "@/lib/permissoes";
export function ApenasPerfis({ perfis, children }: {
    perfis: Perfil[];
    children: ReactNode;
}) {
    const { usuario } = useSessao();
    return usuario && podeAcessar(usuario.role, perfis) ? children : <p role="alert">Você não tem permissão para ver esta página.</p>;
}
