"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { entrar } from "@/services/auth";
import { useSessao } from "@/contexts/SessaoContext";
import { Input } from "@/components/ui/Input";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";

/** Autentica o usuário e comunica os erros retornados pela API. */
export default function Login() {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const { setUsuario } = useSessao();
  const router = useRouter();

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    setEnviando(true);
    setErro("");
    try {
      const usuario = await entrar(String(formulario.get("email")), String(formulario.get("senha")));
      setUsuario(usuario);
      router.replace("/painel");
    } catch (erroRecebido) {
      setErro(erroRecebido instanceof Error ? erroRecebido.message : "Não foi possível entrar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={enviar} className="grid w-full max-w-sm gap-4 rounded-cartao bg-superficie p-8 shadow-suave">
        <h1 className="text-titulo-pagina text-texto">Casa São Domingos Sávio</h1>
        <Input label="E-mail" name="email" type="email" autoComplete="username" required />
        <Input label="Senha" name="senha" type="password" autoComplete="current-password" required />
        {erro && <MensagemErro mensagem={erro} />}
        <Botao type="submit" disabled={enviando}>{enviando ? "Entrando..." : "Entrar"}</Botao>
      </form>
    </main>
  );
}
