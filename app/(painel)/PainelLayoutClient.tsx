"use client";

/** Protege as rotas internas e organiza o menu e a barra superior. */
import { useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSessao } from "@/contexts/SessaoContext";
import { MenuLateral } from "@/components/layout/MenuLateral";
import { BarraSuperior } from "@/components/layout/BarraSuperior";
import { ITENS_MENU } from "@/constants/menu";

export function PainelLayoutClient({ children }: { children: ReactNode }) {
  const { usuario, carregando } = useSessao();
  const router = useRouter();
  const rota = usePathname();

  useEffect(() => {
    if (!carregando && !usuario) {
      router.replace("/login");
    }
  }, [usuario, carregando, router]);

  const item = usuario
    ? ITENS_MENU.find(
        (i) => rota === i.rota || rota.startsWith(i.rota + "/"),
      )
    : undefined;

  const semPermissao = Boolean(
    usuario && item && !item.perfis.includes(usuario.role),
  );

  return (
    <>
      {!usuario && <p className="p-4">Carregando sessão...</p>}

      <div
        className={
          usuario ? "min-h-screen flex flex-col md:flex-row" : "hidden"
        }
        aria-hidden={!usuario}
      >
        {usuario && (
          <div className="print:hidden">
            <MenuLateral perfil={usuario.role} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          {usuario && (
            <div className="print:hidden">
              <BarraSuperior />
            </div>
          )}
          <main className="p-4 print:p-0">
            {/* Sem permissão, a tela nem é montada: não busca dados nem os deixa escondidos na página. */}
            {semPermissao ? (
              <p role="alert">Você não tem permissão para ver esta página.</p>
            ) : (
              usuario && children
            )}
          </main>
        </div>
      </div>
    </>
  );
}