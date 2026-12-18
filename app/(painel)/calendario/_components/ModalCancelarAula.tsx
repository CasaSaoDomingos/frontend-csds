"use client";

import { useState, type FormEvent } from "react";
import { formatarData } from "@/lib/datas";
import { cancelarSessao } from "@/services/calendario";
import type { SessaoAula } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

type ModalCancelarAulaProps = {
  sessao: SessaoAula;
  aoFechar: () => void;
  aoSalvar: () => void;
};

/** Cancela uma aula agendada. Ela continua no calendário com o selo "Cancelada". */
export function ModalCancelarAula({ sessao, aoFechar, aoSalvar }: ModalCancelarAulaProps) {
  const [justificativa, setJustificativa] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function cancelar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const texto = justificativa.trim();
    if (texto.length < 10) {
      setErro("Informe uma justificativa com pelo menos 10 caracteres.");
      return;
    }

    setSalvando(true);
    setErro("");

    try {
      await cancelarSessao(sessao.id, { justificativa: texto });
      aoSalvar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Não foi possível cancelar a aula.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo="Cancelar aula">
      <form onSubmit={cancelar} className="space-y-4">
        {erro && <MensagemErro mensagem={erro} />}

        <p className="text-corpo-sm text-texto-secundario">
          <strong>{sessao.oficina.nome}</strong> • {formatarData(sessao.data)} ({sessao.horaInicio} –{" "}
          {sessao.horaFim})
        </p>

        <div className="flex flex-col gap-1">
          <label htmlFor="justificativa-cancelamento" className="text-corpo-sm font-medium text-texto">
            Justificativa do cancelamento
          </label>
          <textarea
            id="justificativa-cancelamento"
            rows={3}
            minLength={10}
            maxLength={500}
            value={justificativa}
            onChange={(e) => setJustificativa(e.target.value)}
            className="rounded-input border-(length:--borda-input) border-divisor bg-superficie px-3 py-2 text-corpo text-texto outline-none focus:border-secundaria focus:ring-4 focus:ring-azul-suave"
            required
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Botao variante="contorno" onClick={aoFechar} disabled={salvando}>
            Voltar
          </Botao>
          <Botao type="submit" variante="perigo" disabled={salvando}>
            {salvando ? "Cancelando..." : "Confirmar cancelamento"}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}
