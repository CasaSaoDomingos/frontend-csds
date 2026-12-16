"use client";
import { Suspense } from "react";

/** Protege as rotas internas e organiza o menu e a barra superior. */
import { Suspense, useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSessao } from "@/contexts/SessaoContext";
import { MenuLateral } from "@/components/layout/MenuLateral";
import { BarraSuperior } from "@/components/layout/BarraSuperior";
import { ITENS_MENU } from "@/constants/menu";
function ConteudoPainel({ children }: {
    children: ReactNode;
}) {
    const { usuario, carregando } = useSessao();
    const router = useRouter();
    const rota = usePathname();
    useEffect(() => {
        if (!carregando && !usuario)
            router.replace("/login");
    }, [
        usuario,
        carregando,
        router
    ]);
    if (!usuario)
        return <p>Carregando sessão...</p>;
    const item = ITENS_MENU.find(i => rota === i.rota || rota.startsWith(i.rota + "/"));
    return <div className="min-h-screen flex flex-col md:flex-row">
      <MenuLateral perfil={usuario.role}/>
      <div className="flex-1 min-w-0">
        <BarraSuperior />
        <main className="p-4">
          {item && !item.perfis.includes(usuario.role) ? (
            <p>Você não tem permissão para ver esta página.</p>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}

export default function PainelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<p className="p-4">Carregando sessão...</p>}>
      <ConteudoPainel>{children}</ConteudoPainel>
    </Suspense>
  );
}

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-4">Carregando...</p>}>
      <ConteudoPainel>{children}</ConteudoPainel>
    </Suspense>
  );
}
