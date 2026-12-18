"use client";

import { useState, type FormEvent } from "react";
import { remarcarSessao } from "@/services/calendario";
import type { SessaoAula } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

type ModalRemarcarAulaProps = {
  sessao: SessaoAula;
  aoFechar: () => void;
  aoSalvar: () => void;
};

/** Muda a data ou o horário de uma aula agendada. A justificativa fica no histórico da aula. */
export function ModalRemarcarAula({ sessao, aoFechar, aoSalvar }: ModalRemarcarAulaProps) {
  const [data, setData] = useState(sessao.data.slice(0, 10));
  const [horaInicio, setHoraInicio] = useState(sessao.horaInicio);
  const [horaFim, setHoraFim] = useState(sessao.horaFim);
  const [justificativa, setJustificativa] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function remarcar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const texto = justificativa.trim();
    if (texto.length < 10 || texto.length > 500) {
      setErro("A justificativa deve ter entre 10 e 500 caracteres.");
      return;
    }

    setSalvando(true);
    setErro("");

    try {
      await remarcarSessao(sessao.id, { data, horaInicio, horaFim, justificativa: texto });
      aoSalvar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Não foi possível remarcar a aula.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo="Remarcar aula">
      <form onSubmit={remarcar} className="space-y-4">
        {erro && <MensagemErro mensagem={erro} />}

        <p className="text-corpo-sm text-texto-secundario">
          <strong>{sessao.oficina.nome}</strong> • Turma <strong>{sessao.turma.nome}</strong>
        </p>

        <Input label="Nova data" type="date" value={data} onChange={(e) => setData(e.target.value)} required />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Hora de início"
            type="time"
            value={horaInicio}
            onChange={(e) => setHoraInicio(e.target.value)}
            required
          />
          <Input
            label="Hora de término"
            type="time"
            value={horaFim}
            onChange={(e) => setHoraFim(e.target.value)}
            required
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="justificativa-remarcacao" className="text-corpo-sm font-medium text-texto">
            Justificativa (10 a 500 caracteres)
          </label>
          <textarea
            id="justificativa-remarcacao"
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
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Confirmar remarcação"}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}
