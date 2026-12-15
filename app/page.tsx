"use client";

/** Redireciona para o painel ou login conforme a sessão. */
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSessao } from "@/contexts/SessaoContext";
export default function Inicio() {
    const { usuario, carregando } = useSessao();
    const router = useRouter();
    useEffect(() => {
        if (!carregando)
            router.replace(usuario ? "/painel" : "/login");
    }, [
        usuario,
        carregando,
        router
    ]);
    return <p>Carregando...</p>;
}
