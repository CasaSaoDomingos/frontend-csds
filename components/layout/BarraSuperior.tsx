"use client";

/** Exibe o usuário atual e permite encerrar a sessão. */
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSessao } from "@/contexts/SessaoContext";
import { sair } from "@/services/auth";
import type { Perfil } from "@/types/usuario";

const NOME_DO_PERFIL: Record<Perfil, string> = {
  ADMIN: "Administrador",
  COORDENADOR: "Coordenação",
  PROFESSOR: "Professor",
};

/** "Maria da Silva" → "MS": primeira letra do primeiro e do último nome. */
function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/);
  const ultima = partes.length > 1 ? partes[partes.length - 1] : "";
  return (partes[0].charAt(0) + ultima.charAt(0)).toUpperCase();
}

export function BarraSuperior() {
  const { usuario, setUsuario } = useSessao();
  const router = useRouter();
  if (!usuario) return null;

  return (
    <header className="flex items-center justify-end gap-3 border-b border-divisor bg-superficie px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-azul-suave font-semibold text-secundaria"
          aria-hidden
        >
          {iniciais(usuario.nome)}
        </span>
        <span className="grid min-w-0 leading-tight">
          <span className="truncate font-semibold">{usuario.nome}</span>
          <span className="text-corpo-sm text-texto-secundario">{NOME_DO_PERFIL[usuario.role]}</span>
        </span>
      </div>
      <button
        type="button"
        className="flex items-center gap-2 rounded-botao px-3 py-2 font-medium text-texto-secundario transition-colors hover:bg-fundo hover:text-texto"
        onClick={() => {
          setUsuario(null);
          void sair();
          router.replace("/login");
        }}
      >
        <LogOut size={20} aria-hidden />
        <span className="hidden sm:inline">Sair</span>
        <span className="sr-only sm:hidden">Sair</span>
      </button>
    </header>
  );
}
