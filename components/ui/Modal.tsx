"use client";

import { useEffect, type ReactNode } from "react";

type ModalProps = {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  children: ReactNode;
};

export function Modal({ aberto, aoFechar, titulo, children }: ModalProps) {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-texto/50 p-4"
      onClick={aoFechar}
    >
      <div
        className="w-full max-w-lg rounded-cartao bg-superficie p-6 shadow-suave"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-divisor pb-3">
          <h2 className="text-titulo-cartao text-texto">{titulo}</h2>
          <button
            type="button"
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