"use client";

/** Protege as rotas internas e organiza o menu e a barra superior. */
import { Suspense, useEffect, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import { SWRConfig } from "swr";
import { useSessao } from "@/contexts/SessaoContext";
import { VisitaPeloPainelProvider, useVisita } from "@/contexts/VisitaPeloPainelContext";
import { MenuLateral } from "@/components/layout/MenuLateral";
import { BarraSuperior } from "@/components/layout/BarraSuperior";
import { TelaCarregamento } from "@/components/layout/TelaCarregamento";
import { VoltarAoPainel } from "@/components/layout/VoltarAoPainel";
import { ITENS_MENU } from "@/constants/menu";

// Cache próprio do painel: some ao sair e começa vazio no próximo login, para que
// ninguém veja, nem por um instante, os dados buscados pela pessoa anterior.
const CACHE_DO_PAINEL = { provider: () => new Map() };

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
      {/* Conferindo a sessão, ou já sem ela (saiu, venceu ou nem entrou) e a caminho do login. */}
      {!usuario && <TelaCarregamento mensagem={carregando ? "Carregando o sistema..." : "Indo para o login..."} />}

      <div
        className={
          usuario ? "min-h-screen flex flex-col md:flex-row" : "hidden"
        }
        aria-hidden={!usuario}
      >
        {usuario && (
          // Na tela larga, o menu acompanha a rolagem e ocupa a altura toda da janela.
          <div className="print:hidden md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0 lg:w-64 xl:w-66">
            <MenuLateral perfil={usuario.role} />
          </div>
        )}
        <div className="flex-1 min-w-0">
          {usuario && (
            <div className="print:hidden">
              <BarraSuperior />
            </div>
          )}
          <main className="p-4 sm:p-6 lg:p-8 print:p-0">
            {/* Sem permissão, a tela nem é montada: não busca dados nem os deixa escondidos na página. */}
            {semPermissao ? (
              <p role="alert">Você não tem permissão para ver esta página.</p>
            ) : (
              usuario && (
                <SWRConfig key={usuario.id} value={CACHE_DO_PAINEL}>
                  <VisitaPeloPainelProvider>
                    <PaginaDaVisita>{children}</PaginaDaVisita>
                  </VisitaPeloPainelProvider>
                </SWRConfig>
              )
            )}
          </main>
        </div>
      </div>
    </>
  );
}

/** A página atual. Um cartão do painel abre uma visita nova: a página é montada do zero (veja o contexto). */
function PaginaDaVisita({ children }: { children: ReactNode }) {
  const visita = useVisita();
  return (
    // Filtros que chegam pelo endereço (useSearchParams) pedem um Suspense.
    <Suspense key={visita}>
      <VoltarAoPainel />
      {children}
    </Suspense>
  );
}
