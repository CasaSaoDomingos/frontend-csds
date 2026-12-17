"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useSessao } from "@/contexts/SessaoContext";
import { formatarData, formatarDataHora } from "@/lib/datas";
import {
  buscarRelato,
  registrarContatoRelato,
  registrarLeituraRelato,
} from "@/services/relatos";
import type { ContatoResponsavel, Relato, StatusRelato } from "@/types/relato";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { MensagemErro } from "@/components/ui/MensagemErro";

type DetalheRelatoClientProps = {
  relatoId: string;
};

function varianteStatus(status: StatusRelato) {
  if (status === "CONTATO_REALIZADO") return "sucesso" as const;
  if (status === "LIDO") return "info" as const;
  return "aviso" as const;
}

function rotuloStatus(status: StatusRelato) {
  if (status === "CONTATO_REALIZADO") return "Contato realizado";
  if (status === "LIDO") return "Lido";
  return "Novo";
}

function somenteDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

function obterTelefone(contato: ContatoResponsavel): string {
  return contato.whatsapp ?? contato.celular ?? contato.telefone ?? "";
}

function montarLinkWhatsapp(numero: string): string {
  const digitos = somenteDigitos(numero);
  const comDdi = digitos.startsWith("55") ? digitos : `55${digitos}`;
  return `https://wa.me/${comDdi}`;
}

export function DetalheRelatoClient({ relatoId }: DetalheRelatoClientProps) {
  const { usuario } = useSessao();
  const ehGestao =
    usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";

  const [relato, setRelato] = useState<Relato | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [observacao, setObservacao] = useState("");
  const [salvandoContato, setSalvandoContato] = useState(false);
  const [erroContato, setErroContato] = useState("");
  const [avisoSucesso, setAvisoSucesso] = useState("");

  useEffect(() => {
    if (!relatoId) return;
    let ativo = true;

    buscarRelato(relatoId)
      .then(async (dados) => {
        if (!ativo) return;

        if (ehGestao && dados.status === "NOVO") {
          try {
            const atualizado = await registrarLeituraRelato(relatoId);
            if (!ativo) return;
            setRelato({
              ...dados,
              ...atualizado,
              status: atualizado.status ?? "LIDO",
              contatosResponsaveis:
                atualizado.contatosResponsaveis ?? dados.contatosResponsaveis,
            });
          } catch {
            if (!ativo) return;
            setRelato(dados);
          }
        } else {
          setRelato(dados);
        }

        setErro("");
      })
      .catch((err: unknown) => {
        if (!ativo) return;
        setErro(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar o relato.",
        );
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [relatoId, ehGestao]);

  async function handleRegistrarContato(e: FormEvent) {
    e.preventDefault();
    const obsLimpa = observacao.trim();
    if (obsLimpa.length < 5) {
      setErroContato("A observação deve ter pelo menos 5 caracteres.");
      return;
    }

    setSalvandoContato(true);
    setErroContato("");
    setAvisoSucesso("");

    try {
      const atualizado = await registrarContatoRelato(relatoId, obsLimpa);
      setRelato((atual) =>
        atual
          ? {
              ...atual,
              ...atualizado,
              status: atualizado.status ?? "CONTATO_REALIZADO",
              observacaoContato:
                atualizado.observacaoContato ??
                atualizado.observacao ??
                obsLimpa,
              contatosResponsaveis:
                atualizado.contatosResponsaveis ?? atual.contatosResponsaveis,
            }
          : atualizado,
      );
      setObservacao("");
      setAvisoSucesso("Contato com a família registrado com sucesso.");
    } catch (err: unknown) {
      setErroContato(
        err instanceof Error
          ? err.message
          : "Não foi possível registrar o contato.",
      );
    } finally {
      setSalvandoContato(false);
    }
  }

  if (carregando) {
    return <Carregando mensagem="Carregando relato..." />;
  }

  if (erro || !relato) {
    return (
      <div className="space-y-4">
        <MensagemErro mensagem={erro || "Relato não encontrado."} />
        <Link href="/relatos">
          <Botao variante="contorno">Voltar para relatos</Botao>
        </Link>
      </div>
    );
  }

  const nomeProfessor = relato.professor?.nome ?? relato.autor?.nome ?? "—";
  const dataCriacao = relato.criadoEm ?? relato.createdAt;
  const observacaoSalva =
    relato.observacaoContato ?? relato.observacao ?? null;
  const contatos = Array.isArray(relato.contatosResponsaveis)
    ? relato.contatosResponsaveis
    : [];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href="/relatos"
          className="text-corpo-sm font-medium text-secundaria hover:underline"
        >
          ← Voltar para relatos
        </Link>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <h1 className="text-titulo-pagina text-texto">
            Relato · {relato.crianca.nome}
          </h1>
          <Badge variante={varianteStatus(relato.status)}>
            {rotuloStatus(relato.status)}
          </Badge>
        </div>

        <p className="text-corpo-sm text-texto-secundario">
          Oficina <strong>{relato.sessao.oficina.nome}</strong> • Aula em{" "}
          <strong>{formatarData(relato.sessao.data)}</strong>
          {relato.sessao.turma ? (
            <>
              {" "}
              • Turma <strong>{relato.sessao.turma.nome}</strong>
            </>
          ) : null}
        </p>
      </div>

      {avisoSucesso && (
        <div className="rounded-input bg-verde-suave p-4 text-corpo-sm font-bold text-texto">
          {avisoSucesso}
        </div>
      )}

      <Cartao>
        <div className="space-y-3">
          <h2 className="text-titulo-cartao text-texto">Descrição do relato</h2>
          <p className="whitespace-pre-wrap text-corpo text-texto">
            {relato.texto}
          </p>
          <p className="border-t border-divisor pt-3 text-corpo-sm text-texto-secundario">
            Registrado por <strong>{nomeProfessor}</strong>
            {dataCriacao ? ` em ${formatarDataHora(dataCriacao)}` : ""}.
          </p>
        </div>
      </Cartao>

      <Cartao>
        <div className="space-y-2">
          <h2 className="text-titulo-cartao text-texto">Andamento</h2>
          <ul className="space-y-1.5 text-corpo-sm text-texto-secundario">
            <li>
              <strong>Criado:</strong>{" "}
              {dataCriacao ? formatarDataHora(dataCriacao) : "Registrado"} por{" "}
              {nomeProfessor}
            </li>
            <li>
              <strong>Leitura pela coordenação:</strong>{" "}
              {relato.lidoEm
                ? formatarDataHora(relato.lidoEm)
                : relato.status === "NOVO"
                  ? "Aguardando leitura"
                  : "Lido"}
              {relato.lidoPor?.nome ? ` por ${relato.lidoPor.nome}` : ""}
            </li>
            <li>
              <strong>Contato com a família:</strong>{" "}
              {relato.status === "CONTATO_REALIZADO"
                ? relato.contatoRealizadoEm
                  ? formatarDataHora(relato.contatoRealizadoEm)
                  : "Realizado"
                : "Pendente"}
              {relato.contatoRegistradoPor?.nome
                ? ` por ${relato.contatoRegistradoPor.nome}`
                : ""}
            </li>
          </ul>
        </div>
      </Cartao>

      {ehGestao && (
        <Cartao>
          <div className="space-y-3">
            <h2 className="text-titulo-cartao text-texto">
              Contatos dos responsáveis
            </h2>
            {contatos.length === 0 ? (
              <p className="text-corpo-sm text-texto-secundario">
                Nenhum telefone de responsável cadastrado.
              </p>
            ) : (
              <div className="space-y-2">
                {contatos.map((contato, idx) => {
                  const numero = obterTelefone(contato);
                  const digitos = somenteDigitos(numero);
                  return (
                    <div
                      key={contato.id ?? `${numero}-${idx}`}
                      className="flex flex-col justify-between gap-2 rounded-input bg-fundo p-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-bold text-texto">
                          {contato.nome ?? "Responsável"}
                          {contato.parentesco ? ` (${contato.parentesco})` : ""}
                        </p>
                        <p className="text-corpo-sm text-texto-secundario">
                          {numero || "Telefone não informado"}
                        </p>
                      </div>

                      {digitos && (
                        <div className="flex flex-wrap gap-2">
                          <a href={`tel:${digitos}`}>
                            <Botao variante="contorno" tamanho="pequeno">
                              Ligar
                            </Botao>
                          </a>
                          <a
                            href={montarLinkWhatsapp(numero)}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Botao variante="primario" tamanho="pequeno">
                              WhatsApp
                            </Botao>
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Cartao>
      )}

      {ehGestao && relato.status !== "CONTATO_REALIZADO" && (
        <Cartao>
          <form onSubmit={handleRegistrarContato} className="space-y-4">
            <h2 className="text-titulo-cartao text-texto">Registrar contato</h2>
            <p className="text-corpo-sm text-texto-secundario">
              O contato só pode ser registrado uma vez e será adicionado
              automaticamente ao histórico da criança.
            </p>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="observacao-contato"
                className="text-corpo-sm font-medium text-texto"
              >
                Observação do contato com a família
              </label>
              <textarea
                id="observacao-contato"
                rows={4}
                minLength={5}
                maxLength={2000}
                required
                value={observacao}
                onChange={(e) => {
                  setObservacao(e.target.value);
                  if (erroContato) setErroContato("");
                }}
                placeholder="Descreva como foi o contato com o responsável..."
                className="w-full rounded-input border-(length:--borda-input) border-divisor bg-superficie px-3 py-2.5 text-corpo text-texto outline-none focus:border-secundaria focus:ring-4 focus:ring-azul-suave"
              />
              <div className="flex items-center justify-between text-corpo-sm text-texto-secundario">
                <span>Mínimo de 5 caracteres</span>
                <span>{observacao.length}/2000</span>
              </div>
            </div>

            {erroContato && <MensagemErro mensagem={erroContato} />}

            <div className="flex justify-end">
              <Botao
                type="submit"
                disabled={salvandoContato || observacao.trim().length < 5}
              >
                {salvandoContato ? "Registrando..." : "Registrar contato"}
              </Botao>
            </div>
          </form>
        </Cartao>
      )}

      {ehGestao &&
        relato.status === "CONTATO_REALIZADO" &&
        observacaoSalva && (
          <Cartao>
            <div className="space-y-2">
              <h2 className="text-titulo-cartao text-texto">
                Observação do contato realizado
              </h2>
              <p className="whitespace-pre-wrap text-corpo text-texto">
                {observacaoSalva}
              </p>
            </div>
          </Cartao>
        )}
    </div>
  );
}