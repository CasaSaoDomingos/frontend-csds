"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { pedirRecuperacaoSenha } from "@/services/auth";
import { Botao, classesBotao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";

export function FormularioEsqueciSenha() {
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formulario = new FormData(evento.currentTarget);
    setEnviando(true);
    setErro("");
    try {
      setAviso(await pedirRecuperacaoSenha(String(formulario.get("email"))));
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível enviar o pedido.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="flex w-full max-w-110 flex-col gap-6 rounded-cartao bg-superficie p-10 shadow-suave">
      <h2 className="text-titulo-pagina text-texto">Esqueci minha senha</h2>
      {aviso ? (
        <p role="status" className="text-corpo text-texto">
          {aviso} Confira também a caixa de spam. O link vale por pouco tempo.
        </p>
      ) : (
        <>
          <p className="text-corpo-sm text-texto-secundario">
            Informe o e-mail cadastrado. Enviaremos um link para você criar uma nova senha.
          </p>
          <Input label="E-mail" name="email" type="email" autoComplete="username" required />
          {erro && <MensagemErro mensagem={erro} />}
          <Botao type="submit" disabled={enviando}>
            {enviando ? "Enviando..." : "Enviar link"}
          </Botao>
        </>
      )}
      <Link href="/login" className={classesBotao("fantasma", "pequeno")}>
        Voltar para o login
      </Link>
    </form>
  );
}
