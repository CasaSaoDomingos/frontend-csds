"use client";

import { useEffect, useId, type ReactNode } from "react";

type ModalProps = {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  children: ReactNode;
};

export function Modal({ aberto, aoFechar, titulo, children }: ModalProps) {
  const idTitulo = useId();

  useEffect(() => {
    if (!aberto) return;
    const aoPressionarEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") aoFechar();
    };
    window.addEventListener("keydown", aoPressionarEsc);
    return () => window.removeEventListener("keydown", aoPressionarEsc);
  }, [aberto, aoFechar]);

  if (!aberto) return null;

  return (
    <div
      // data-sem-arrastar: um modal aberto de dentro do calendário não troca de semana ao ser arrastado.
      data-sem-arrastar
      className="fixed inset-0 z-50 flex cursor-auto items-center justify-center bg-texto/50 p-4"
      onClick={aoFechar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        // Formulário maior que a tela (celular, janela baixa): o conteúdo rola dentro do modal.
        className="max-h-[calc(100dvh-2rem)] w-full max-w-lg overflow-y-auto rounded-cartao bg-superficie p-6 shadow-suave"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-divisor pb-3">
          <h2 id={idTitulo} className="text-titulo-cartao text-texto">
            {titulo}
          </h2>
          <button
            type="button"
            aria-label="Fechar"
            onClick={aoFechar}
            className="text-texto-secundario hover:text-texto"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
