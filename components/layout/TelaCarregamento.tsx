import { INSTITUICAO } from "@/constants/institucional";
import { Emblema } from "./Logo";

type TelaCarregamentoProps = {
  /** Texto abaixo do nome da Casa. */
  mensagem?: string;
  /** Cobre a tela atual (por cima de tudo) em vez de ocupar o lugar dela, como na troca do login para o painel. */
  sobreposta?: boolean;
};

/**
 * Tela de carregamento do sistema: o emblema da Casa dentro de um anel que gira, nas cores
 * da marca. Aparece enquanto o painel confere a sessão (ao abrir ou recarregar a página),
 * na entrada depois do login e na ida para o login (ao sair ou com a sessão vencida).
 * Quem pediu menos movimento no sistema operacional vê o anel parado.
 */
export function TelaCarregamento({ mensagem = "Carregando o sistema...", sobreposta = false }: TelaCarregamentoProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-6 bg-fundo p-6 text-center ${
        sobreposta ? "fixed inset-0 z-50" : "min-h-screen w-full"
      }`}
    >
      <div className="relative grid size-24 place-items-center">
        <span aria-hidden className="absolute inset-0 rounded-full border-4 border-azul-suave" />
        <span
          aria-hidden
          className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-verde-vitalidade [animation-duration:1.1s] motion-reduce:animate-none"
        />
        <Emblema className="size-16" tamanho={64} />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-titulo-cartao font-bold text-marrom-historico">{INSTITUICAO.nome}</span>
        <span className="text-corpo-sm text-texto-secundario">{mensagem}</span>
      </div>
    </div>
  );
}
