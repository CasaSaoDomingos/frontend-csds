"use client";

/** Compartilha o usuário autenticado e acompanha o estado da sessão via SWR. */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import useSWR from "swr";
import { lerToken } from "@/lib/sessao";
import { buscarUsuarioLogado } from "@/services/auth";
import type { Usuario } from "@/types/usuario";

const CHAVE_SESSAO = "/auth/me";

const inscricaoVazia = () => () => {};

type SessaoContexto = {
  usuario: Usuario | null;
  carregando: boolean;
  setUsuario: (u: Usuario | null) => void;
};

const Contexto = createContext<SessaoContexto | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
  const hidratado = useSyncExternalStore(
    inscricaoVazia,
    () => true,
    () => false,
  );
  const [temTokenOverride, setTemTokenOverride] = useState<boolean | null>(null);

  const temToken = hidratado
    ? (temTokenOverride ?? Boolean(lerToken()))
    : false;

  const { data, isLoading, mutate } = useSWR<Usuario | null>(
    temToken ? CHAVE_SESSAO : null,
    () => buscarUsuarioLogado(),
    {
      shouldRetryOnError: false,
      revalidateOnFocus: false,
    },
  );

  const setUsuario = useCallback(
    (u: Usuario | null) => {
      setTemTokenOverride(Boolean(u));
      void mutate(u, { revalidate: false });
    },
    [mutate],
  );

  useEffect(() => {
    const sair = () => setUsuario(null);
    window.addEventListener("csds:sair", sair);
    return () => window.removeEventListener("csds:sair", sair);
  }, [setUsuario]);

  const usuario = data ?? null;
  const carregando = !hidratado || (temToken && isLoading);

  return (
    <Contexto.Provider value={{ usuario, carregando, setUsuario }}>
      {children}
    </Contexto.Provider>
  );
}

// Recupera o contexto compartilhado e verifica se o provedor está disponível.
export function useSessao() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("Sessão indisponível");
  return contexto;
}