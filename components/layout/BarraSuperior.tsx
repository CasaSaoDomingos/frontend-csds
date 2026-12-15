"use client";

/** Exibe o usuário atual e permite encerrar a sessão. */
import { useSessao } from "@/contexts/SessaoContext";
import { sair } from "@/services/auth";
import { useRouter } from "next/navigation";
export function BarraSuperior() {
    const { usuario, setUsuario } = useSessao();
    const router = useRouter();
    return <header className="bg-superficie p-4 flex justify-between">
      <span>{usuario?.nome} — {usuario?.role}</span>
      <button onClick={() => {
        setUsuario(null);
        void sair();
        router.replace("/login");
    }}>Sair</button>
    </header>;
}
