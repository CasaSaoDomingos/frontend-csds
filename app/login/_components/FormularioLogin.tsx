"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { entrar } from "@/services/auth";
import { useSessao } from "@/contexts/SessaoContext";
import { CartaoAcesso } from "@/components/layout/CartaoAcesso";
import { TelaCarregamento } from "@/components/layout/TelaCarregamento";
import { Botao, classesBotao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";

export function FormularioLogin() {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  // Depois do login certo, a tela de carregamento cobre o formulário até o painel abrir.
  const [entrando, setEntrando] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);
  // O Next guarda esta tela escondida enquanto o painel está aberto. Ao escondê-la, a cobertura
  // sai e os campos são limpos: quando a pessoa sair do sistema, o login volta vazio, sem o
  // e-mail e a senha de quem acabou de sair.
  useEffect(() => {
    const campos = formulario.current;
    return () => {
      campos?.reset();
      setEntrando(false);
    };
  }, []);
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
      setEntrando(true);
      router.replace("/painel");
    } catch (erroRecebido) {
      setErro(erroRecebido instanceof Error ? erroRecebido.message : "Não foi possível entrar.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      {entrando && <TelaCarregamento mensagem="Entrando no sistema..." sobreposta />}
      <CartaoAcesso titulo="Entrar no sistema" subtitulo="Use o e-mail e a senha cadastrados pela coordenação.">
        <form ref={formulario} onSubmit={enviar} className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            <Input
              label="E-mail"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="nome@casasaodomingos.org.br"
              icone={<Mail size={20} aria-hidden />}
              required
            />
            <Input
              label="Senha"
              name="senha"
              type="password"
              autoComplete="current-password"
              icone={<Lock size={20} aria-hidden />}
              required
            />
          </div>
          <div className="flex justify-end">
            <Link href="/esqueci-senha" className={classesBotao("fantasma", "pequeno")}>
              Esqueci minha senha
            </Link>
          </div>
          {erro && <MensagemErro mensagem={erro} />}
          <Botao type="submit" disabled={enviando} className="w-full">
            {enviando ? "Entrando..." : "Entrar"}
          </Botao>
          <p className="flex items-center gap-2 text-corpo-sm text-texto-secundario">
            <Lock size={16} aria-hidden className="shrink-0" />
            Acesso restrito à equipe. Dados protegidos conforme a LGPD.
          </p>
        </form>
      </CartaoAcesso>
    </>
  );
}
