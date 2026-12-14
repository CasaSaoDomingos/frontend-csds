"use client";

/** Compartilha o usuário autenticado e acompanha o estado da sessão. */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { lerToken } from "@/lib/sessao";
import { buscarUsuarioLogado } from "@/services/auth";
import type { Usuario } from "@/types/usuario";
const Contexto = createContext<{
    usuario: Usuario | null;
    carregando: boolean;
    setUsuario: (u: Usuario | null) => void;
} | null>(null);
export function SessaoProvider({ children }: {
    children: ReactNode;
}) {
    const [usuario, setUsuario] = useState<Usuario | null>(null);
    const [carregando, setCarregando] = useState(true);
    useEffect(() => {
        let ativo = true;
        const sair = () => setUsuario(null);
        window.addEventListener("csds:sair", sair);
        (lerToken() ? buscarUsuarioLogado() : Promise.resolve(null)).then(u => {
            if (ativo)
                setUsuario(u);
        }).catch(() => {
            if (ativo)
                setUsuario(null);
        }).finally(() => {
            if (ativo)
                setCarregando(false);
        });
        return () => {
            ativo = false;
            window.removeEventListener("csds:sair", sair);
        };
    }, []);
    return <Contexto.Provider value={{
        usuario,
        carregando,
        setUsuario
    }}>
      {children}
    </Contexto.Provider>;
}
// Recupera o contexto compartilhado e verifica se o provedor está disponível.
export function useSessao() {
    const contexto = useContext(Contexto);
    if (!contexto)
        throw new Error("Sessão indisponível");
    return contexto;
}
