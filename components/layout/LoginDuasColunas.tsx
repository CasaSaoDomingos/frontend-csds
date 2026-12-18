import { Suspense, type ReactNode } from "react";
import { NumerosLogin } from "@/components/layout/NumerosLogin";
import { INSTITUICAO } from "@/constants/institucional";

/** Login, "esqueci minha senha" e "redefinir senha": painel institucional à esquerda (só em telas grandes) e o formulário à direita. */
export function LoginDuasColunas({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-azul-institucional p-12 text-superficie lg:flex">
        <span className="text-titulo-cartao font-bold">{INSTITUICAO.nome}</span>
        <div>
          <p className="text-corpo-sm uppercase tracking-wide opacity-80">{INSTITUICAO.subtitulo}</p>
          <h1 className="mt-3 text-titulo-pagina">{INSTITUICAO.chamada}</h1>
          <p className="mt-6 max-w-lg text-corpo">{INSTITUICAO.descricao}</p>
          <Suspense fallback={null}><NumerosLogin /></Suspense>
        </div>
        <p className="text-corpo-sm opacity-80">© 2026 Casa São Domingos Sávio</p>
      </section>
      <section className="flex items-center justify-center bg-fundo p-6">{children}</section>
    </main>
  );
}
