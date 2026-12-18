"use client";

import { useState } from "react";
import { formatarData } from "@/lib/datas";
import { ErroApi } from "@/services/api";
import { excluirSessao } from "@/services/calendario";
import type { SessaoAula } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

type ModalExcluirAulaProps = {
  sessao: SessaoAula;
  aoFechar: () => void;
  aoExcluir: () => void;
  /** Abre o "Cancelar aula" quando a API recusa a exclusão porque a aula já tem chamada. */
  aoCancelar: () => void;
};

/**
 * Apaga uma aula criada por engano. Uma aula com lista de chamada não pode ser apagada
 * (a API devolve 409): o modal explica e oferece cancelar, que mantém o histórico.
 */
export function ModalExcluirAula({ sessao, aoFechar, aoExcluir, aoCancelar }: ModalExcluirAulaProps) {
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState("");
  const [temChamada, setTemChamada] = useState(false);

  async function excluir() {
    setExcluindo(true);
    setErro("");
    try {
      await excluirSessao(sessao.id);
      aoExcluir();
    } catch (err: unknown) {
      if (err instanceof ErroApi && err.status === 409) {
        setTemChamada(true);
      } else {
        setErro(err instanceof Error ? err.message : "Não foi possível excluir a aula.");
      }
      setExcluindo(false);
    }
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo="Excluir aula">
      <div className="flex flex-col gap-4">
        <p className="text-corpo-sm text-texto-secundario">
          <strong>{sessao.oficina.nome}</strong> • {sessao.turma.nome} • {formatarData(sessao.data)} (
          {sessao.horaInicio} – {sessao.horaFim})
        </p>

        {temChamada ? (
          <MensagemErro mensagem='Esta aula já tem lista de chamada e não pode ser excluída. Cancele a aula: ela continua no calendário com o selo "Cancelada" e a chamada fica guardada.' />
        ) : (
          <p className="text-corpo text-texto">
            Use para uma aula criada por engano. Ela some do calendário e não dá para desfazer.
          </p>
        )}
        {erro && <MensagemErro mensagem={erro} />}

        <div className="flex justify-end gap-3">
          <Botao variante="contorno" onClick={aoFechar} disabled={excluindo}>
            Voltar
          </Botao>
          {temChamada ? (
            <Botao variante="perigo" onClick={aoCancelar}>
              Cancelar aula
            </Botao>
          ) : (
            <Botao variante="perigo" onClick={excluir} disabled={excluindo}>
              {excluindo ? "Excluindo..." : "Excluir aula"}
            </Botao>
          )}
        </div>
      </div>
    </Modal>
  );
}
