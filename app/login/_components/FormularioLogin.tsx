"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { entrar } from "@/services/auth";
import { useSessao } from "@/contexts/SessaoContext";
import { Input } from "@/components/ui/Input";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";

/** Preserva a autenticação, sessão e mensagens da API existentes. */
export function FormularioLogin() {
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
    <form onSubmit={enviar} className="grid w-full max-w-md gap-4 rounded-cartao bg-superficie p-8 shadow-suave">
      <h2 className="text-titulo-pagina text-texto">Entrar no sistema</h2>
      <p className="text-corpo-sm text-texto-secundario">Use o e-mail e a senha cadastrados pela coordenação.</p>
      <Input label="E-mail" name="email" type="email" autoComplete="username" required />
      <Input label="Senha" name="senha" type="password" autoComplete="current-password" required />
      <Link href="/esqueci-senha" className="justify-self-end text-corpo-sm font-bold text-secundaria hover:underline">
        Esqueci minha senha
      </Link>
      {erro && <MensagemErro mensagem={erro} />}
      <Botao type="submit" disabled={enviando}>{enviando ? "Entrando..." : "Entrar"}</Botao>
      <p className="text-corpo-sm text-texto-secundario">Acesso restrito à equipe. Dados protegidos conforme a LGPD.</p>
      <Link href="/" className="text-corpo-sm font-bold text-secundaria hover:underline">Voltar para o site</Link>
    </form>
  );
}
