"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useConsulta } from "@/hooks/useConsulta";
import { useAbrirPeloPainel } from "@/contexts/VisitaPeloPainelContext";
import { Modal } from "@/components/ui/Modal";
import { Carregando } from "@/components/ui/Carregando";
import { MensagemErro } from "@/components/ui/MensagemErro";

export type ItemDaLista = { id: string; titulo: string; detalhe?: string; href?: string };

type ListaNoModalProps = {
  titulo: string;
  /** Texto curto acima da lista, explicando o que ela mostra. */
  explicacao: string;
  aberto: boolean;
  aoFechar: () => void;
  /** Chave do cache: a lista só é buscada quando o modal abre. */
  chave: string;
  buscar: () => Promise<ItemDaLista[]>;
  vazio: string;
};

/** Lista que abre ao clicar num cartão do painel que não tem uma página própria para mostrar. */
export function ListaNoModal({ titulo, explicacao, aberto, aoFechar, chave, buscar, vazio }: ListaNoModalProps) {
  const { dados, erro, carregando } = useConsulta(aberto ? ["painel-lista", chave] : null, buscar);
  const aoAbrir = useAbrirPeloPainel();
  return (
    <Modal aberto={aberto} aoFechar={aoFechar} titulo={titulo}>
      <div className="grid max-h-[70vh] gap-3 overflow-y-auto">
        <p className="text-corpo-sm text-texto-secundario">{explicacao}</p>
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} />
        ) : !dados?.length ? (
          <p>{vazio}</p>
        ) : (
          <ul className="grid divide-y divide-divisor">
            {dados.map((item) => {
              const conteudo = (
                <span className="grid">
                  <span className="font-medium text-texto">{item.titulo}</span>
                  {item.detalhe && <span className="text-corpo-sm text-texto-secundario">{item.detalhe}</span>}
                </span>
              );
              return (
                <li key={item.id}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      onClick={aoAbrir}
                      className="flex items-center justify-between gap-3 rounded-md px-2 py-2.5 hover:bg-fundo"
                    >
                      {conteudo}
                      <ChevronRight size={16} aria-hidden className="shrink-0 text-texto-secundario" />
                    </Link>
                  ) : (
                    <div className="px-2 py-2.5">{conteudo}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Modal>
  );
}
