"use client";

/** Exibe o formulário de autenticação e trata o retorno da API. */
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { entrar } from "@/services/auth";
import { useSessao } from "@/contexts/SessaoContext";
export default function Login() {
    const [erro, setErro] = useState("");
    const [enviando, setEnviando] = useState(false);
    const { setUsuario } = useSessao();
    const router = useRouter();
    // Prepara e envia os dados; trata o resultado e os erros da operação.
    async function enviar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setEnviando(true);
        setErro("");
        try {
            setUsuario(await entrar(String(f.get("email")), String(f.get("senha"))));
            router.replace("/painel");
        }
        catch (e) {
            setErro((e as Error).message);
        }
        finally {
            setEnviando(false);
        }
    }
    return <main className="min-h-screen grid place-items-center p-4">
      <form
          onSubmit={enviar}
          className="bg-superficie rounded-cartao shadow-suave p-8 grid gap-4"
        >
        <h1 className="text-titulo-pagina">Casa São Domingos Sávio</h1>
        <label>E-mail<input
            className="block border border-divisor p-2 w-full"
            name="email"
            type="email"
            required
          /></label>
        <label>Senha<input
            className="block border border-divisor p-2 w-full"
            name="senha"
            type="password"
            required
          /></label>
        {erro && <p role="alert">
          {erro}
        </p>}
        <button
            className="bg-primaria rounded-botao p-3"
            disabled={enviando}
          >
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>;
}
