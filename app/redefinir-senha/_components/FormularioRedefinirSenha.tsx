"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { redefinirSenha } from "@/services/auth";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";

const MINIMO_SENHA = 8;

export function FormularioRedefinirSenha() {
  const token = useSearchParams().get("token") ?? "";
  const [erro, setErro] = useState("");
  const [concluido, setConcluido] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    const novaSenha = String(formulario.get("novaSenha"));
    const confirmarSenha = String(formulario.get("confirmarSenha"));
    if (novaSenha !== confirmarSenha) {
      setErro("As senhas não conferem.");
      return;
    }
    setEnviando(true);
    setErro("");
    try {
      setConcluido(await redefinirSenha(token, novaSenha, confirmarSenha));
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível redefinir a senha.");
    } finally {
      setEnviando(false);
    }
  }

  const cartao = "grid w-full max-w-md gap-4 rounded-cartao bg-superficie p-8 shadow-suave";

  if (!token) {
    return (
      <div className={cartao}>
        <h2 className="text-titulo-pagina text-texto">Link inválido</h2>
        <p className="text-corpo text-texto-secundario">Abra o link completo que chegou no seu e-mail, ou peça um novo.</p>
        <Link href="/esqueci-senha" className="text-corpo-sm font-bold text-secundaria hover:underline">
          Pedir um novo link
        </Link>
      </div>
    );
  }

  if (concluido) {
    return (
      <div className={cartao}>
        <h2 className="text-titulo-pagina text-texto">Senha redefinida</h2>
        <p role="status" className="text-corpo text-texto">
          {concluido}
        </p>
        <Link href="/login" className="text-corpo-sm font-bold text-secundaria hover:underline">
          Ir para o login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className={cartao}>
      <h2 className="text-titulo-pagina text-texto">Criar nova senha</h2>
      <Input
        label="Nova senha"
        name="novaSenha"
        type="password"
        autoComplete="new-password"
        minLength={MINIMO_SENHA}
        maxLength={72}
        placeholder={`Pelo menos ${MINIMO_SENHA} caracteres`}
        required
      />
      <Input label="Confirmar nova senha" name="confirmarSenha" type="password" autoComplete="new-password" required />
      {erro && <MensagemErro mensagem={erro} />}
      <Botao type="submit" disabled={enviando}>
        {enviando ? "Salvando..." : "Salvar nova senha"}
      </Botao>
      <Link href="/esqueci-senha" className="text-corpo-sm font-bold text-secundaria hover:underline">
        Pedir um novo link
      </Link>
    </form>
  );
}
