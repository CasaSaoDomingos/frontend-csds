import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { INSTITUICAO, LOGIN } from "@/constants/institucional";
import { Logo } from "@/components/layout/Logo";
import { classesBotao } from "@/components/ui/Botao";
import { NumerosLogin } from "@/components/layout/NumerosLogin";
import { Sobretitulo } from "@/components/ui/Sobretitulo";

/**
 * Login, "esqueci minha senha" e "redefinir senha" ("Login · Desktop" no Figma):
 * painel azul à esquerda (só em telas grandes) e o cartão do formulário à direita.
 */
export function LoginDuasColunas({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen bg-fundo lg:grid-cols-[640px_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-azul-institucional px-16 py-14 lg:flex">
        {/* Círculos decorativos */}
        <span aria-hidden className="absolute -right-52 -bottom-36 size-130 rounded-full bg-verde-vitalidade/12" />
        <span aria-hidden className="absolute -top-20 -right-15 size-65 rounded-full bg-azul-sereno/30" />

        <Link href="/" aria-label="Voltar para a página inicial" className="relative self-start">
          <Logo fundo="escuro" />
        </Link>
        <div className="relative flex flex-col gap-5">
          <Sobretitulo className="text-verde-vitalidade">{LOGIN.sobretitulo}</Sobretitulo>
          <h1 className="max-w-130 text-kpi text-superficie">{INSTITUICAO.chamada}</h1>
          <p className="max-w-115 text-corpo text-superficie/70">{LOGIN.descricao}</p>
          <Suspense fallback={null}>
            <NumerosLogin />
          </Suspense>
        </div>
        <p className="relative text-corpo-sm text-superficie/50">© 2026 Casa São Domingos Sávio</p>
      </section>
      <section className="flex flex-col gap-6 p-6 lg:p-8">
        <Link href="/" className={`self-start ${classesBotao("contorno", "pequeno")}`}>
          <ArrowLeft size={16} aria-hidden />
          Voltar para o site
        </Link>
        <div className="flex flex-1 items-center justify-center">{children}</div>
      </section>
    </main>
  );
}
