"use client";

import type { FormEvent } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { useMatricularEmOficinas, type SituacaoNaOficina } from "@/hooks/useMatricularEmOficinas";
import { Botao } from "@/components/ui/Botao";
import { CaixaSelecao } from "@/components/ui/CaixaSelecao";
import { MensagemErro } from "@/components/ui/MensagemErro";

type FormularioMatriculaProps = {
  criancaId: string;
  aoCancelar: () => void;
  /** Chamado depois de cada envio, para a tela recarregar a lista de matrículas. */
  aoMatricular: () => void;
  /** Chamado quando todas as matrículas deram certo. */
  aoConcluir: () => void;
};

const AJUDA: Record<SituacaoNaOficina, string | undefined> = {
  DISPONIVEL: undefined,
  ATIVA: "Já matriculado.",
  PAUSADA: "Matrícula pausada: reative na lista de matrículas.",
  ENCERRADA: "Já foi matriculado antes: a matrícula volta a ficar ativa.",
};

/** Lista de oficinas para marcar de uma vez em quais o aluno vai se matricular. */
export function FormularioMatricula({ criancaId, aoCancelar, aoMatricular, aoConcluir }: FormularioMatriculaProps) {
  const { opcoes, carregando, erro, selecionadas, alternar, resultados, salvando, matricular } =
    useMatricularEmOficinas(criancaId);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (selecionadas.length === 0) return;
    const lista = await matricular();
    aoMatricular();
    if (lista.every((r) => r.ok)) aoConcluir();
  }

  const disponiveis = opcoes.filter((o) => o.situacao !== "ATIVA" && o.situacao !== "PAUSADA");
  const textoBotao =
    selecionadas.length > 1 ? `Matricular em ${selecionadas.length} oficinas` : "Matricular";

  return (
    <form onSubmit={enviar} className="space-y-4">
      {carregando ? (
        <p className="text-corpo-sm text-texto-secundario">Carregando oficinas...</p>
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : opcoes.length === 0 ? (
        <p className="text-corpo-sm text-texto-secundario">Nenhuma oficina ativa cadastrada.</p>
      ) : (
        <fieldset className="space-y-2">
          <legend className="mb-2 text-corpo-sm font-medium text-texto">
            Oficinas <span className="font-normal text-texto-secundario">(marque uma ou mais)</span>
          </legend>
          <div className="max-h-72 space-y-3 overflow-y-auto rounded-input border border-divisor p-3">
            {opcoes.map((oficina) => {
              const travada = oficina.situacao === "ATIVA" || oficina.situacao === "PAUSADA";
              return (
                <CaixaSelecao
                  key={oficina.id}
                  label={oficina.nome}
                  ajuda={AJUDA[oficina.situacao]}
                  checked={travada || selecionadas.includes(oficina.id)}
                  disabled={travada || salvando}
                  onChange={() => alternar(oficina.id)}
                />
              );
            })}
          </div>
          {disponiveis.length === 0 && (
            <p className="text-corpo-sm text-texto-secundario">O aluno já está em todas as oficinas ativas.</p>
          )}
        </fieldset>
      )}

      {resultados.some((r) => !r.ok) && (
        <ul className="space-y-1 rounded-input bg-fundo p-3 text-corpo-sm" aria-live="polite">
          {resultados.map((r) => (
            <li key={r.oficinaId} className="flex items-start gap-2 text-texto">
              {r.ok ? (
                <CheckCircle2 size={16} aria-hidden className="mt-0.5 shrink-0 text-sucesso" />
              ) : (
                <XCircle size={16} aria-hidden className="mt-0.5 shrink-0 text-perigo" />
              )}
              <span>
                <strong>{r.nome}</strong>: {r.ok ? "matriculado." : r.mensagem}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <Botao variante="contorno" onClick={aoCancelar} disabled={salvando}>
          {resultados.length ? "Fechar" : "Cancelar"}
        </Botao>
        <Botao type="submit" disabled={salvando || selecionadas.length === 0}>
          {salvando ? "Matriculando..." : textoBotao}
        </Botao>
      </div>
    </form>
  );
}
