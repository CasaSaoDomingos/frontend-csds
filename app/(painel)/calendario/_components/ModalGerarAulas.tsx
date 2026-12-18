"use client";

import { useState, type FormEvent } from "react";
import { gerarSessoes } from "@/services/calendario";
import type { ResultadoGerarSessoes } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

type ModalGerarAulasProps = {
  /** Período sugerido ao abrir: a semana que está na tela. */
  deInicial: string;
  ateInicial: string;
  aoFechar: () => void;
  /** Chamado depois de gerar, para a semana recarregar. O modal continua aberto com o resultado. */
  aoGerar: () => void;
};

/** Cria as aulas do período a partir da grade de horários. As que já existem não são duplicadas. */
export function ModalGerarAulas({ deInicial, ateInicial, aoFechar, aoGerar }: ModalGerarAulasProps) {
  const [de, setDe] = useState(deInicial);
  const [ate, setAte] = useState(ateInicial);
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState("");
  const [resultado, setResultado] = useState<ResultadoGerarSessoes | null>(null);

  async function gerar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGerando(true);
    setErro("");
    setResultado(null);

    try {
      setResultado(await gerarSessoes({ de, ate }));
      aoGerar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Não foi possível gerar as aulas.");
    } finally {
      setGerando(false);
    }
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo="Gerar aulas no período">
      <form onSubmit={gerar} className="space-y-4">
        {erro && <MensagemErro mensagem={erro} />}

        {resultado && (
          <div className="rounded-input bg-verde-suave p-4 text-corpo-sm text-texto">
            <p className="font-bold">Geração concluída com sucesso!</p>
            <p className="mt-1">
              Aulas criadas: <strong>{resultado.criadas}</strong> • Já existentes:{" "}
              <strong>{resultado.jaExistentes}</strong>
            </p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Data inicial" type="date" value={de} onChange={(e) => setDe(e.target.value)} required />
          <Input label="Data final" type="date" value={ate} onChange={(e) => setAte(e.target.value)} required />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Botao variante="contorno" onClick={aoFechar} disabled={gerando}>
            Fechar
          </Botao>
          <Botao type="submit" disabled={gerando}>
            {gerando ? "Gerando..." : "Gerar aulas"}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}
