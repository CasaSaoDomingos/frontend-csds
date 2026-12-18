"use client";

import { useState, type FormEvent } from "react";
import { formatarData } from "@/lib/datas";
import { editarSessao } from "@/services/calendario";
import type { EditarSessaoPayload, SessaoAula } from "@/types/calendario";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select, type OpcaoSelect } from "@/components/ui/Select";

type ModalEditarAulaProps = {
  sessao: SessaoAula;
  opcoesOficinas: OpcaoSelect[];
  opcoesTurmas: OpcaoSelect[];
  aoFechar: () => void;
  aoSalvar: () => void;
};

/** Garante que a oficina ou turma atual da aula aparece no select, mesmo se não está mais na lista. */
function comAtual(opcoes: OpcaoSelect[], atual: { id: string; nome: string }) {
  return opcoes.some((o) => o.valor === atual.id) ? opcoes : [{ valor: atual.id, rotulo: atual.nome }, ...opcoes];
}

/**
 * Edita a observação, a oficina ou a turma de uma aula (ex.: aula avulsa criada na turma errada).
 * Data e horário mudam em "Remarcar"; para desmarcar, "Cancelar". Só vai para a API o que mudou.
 */
export function ModalEditarAula({ sessao, opcoesOficinas, opcoesTurmas, aoFechar, aoSalvar }: ModalEditarAulaProps) {
  const [oficinaId, setOficinaId] = useState(sessao.oficina.id);
  const [turmaId, setTurmaId] = useState(sessao.turma.id);
  const [observacao, setObservacao] = useState(sessao.observacao ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const mudancas: EditarSessaoPayload = {};
    if (oficinaId !== sessao.oficina.id) mudancas.oficinaId = oficinaId;
    if (turmaId !== sessao.turma.id) mudancas.turmaId = turmaId;
    if (observacao.trim() !== (sessao.observacao ?? "")) mudancas.observacao = observacao.trim();
    if (Object.keys(mudancas).length === 0) {
      aoFechar();
      return;
    }

    setSalvando(true);
    setErro("");
    try {
      await editarSessao(sessao.id, mudancas);
      aoSalvar();
    } catch (err: unknown) {
      // Ex.: trocar a turma de uma aula que já tem presença registrada.
      setErro(err instanceof Error ? err.message : "Não foi possível salvar a aula.");
      setSalvando(false);
    }
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo="Editar aula">
      <form onSubmit={salvar} className="flex flex-col gap-4">
        <p className="text-corpo-sm text-texto-secundario">
          {formatarData(sessao.data)} ({sessao.horaInicio} – {sessao.horaFim}). Para mudar a data ou o horário, use
          &quot;Remarcar&quot;.
        </p>
        <Select
          label="Oficina"
          opcoes={comAtual(opcoesOficinas, sessao.oficina)}
          value={oficinaId}
          onChange={(e) => setOficinaId(e.target.value)}
          required
        />
        <Select
          label="Turma"
          opcoes={comAtual(opcoesTurmas, sessao.turma)}
          value={turmaId}
          onChange={(e) => setTurmaId(e.target.value)}
          required
        />
        <p className="text-corpo-sm text-texto-secundario">
          A oficina e a turma só mudam enquanto a aula não tem presença registrada.
        </p>
        <AreaTexto
          label="Observação (opcional)"
          rows={2}
          maxLength={500}
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
        />
        {erro && <MensagemErro mensagem={erro} />}
        <div className="flex justify-end gap-2">
          <Botao variante="contorno" onClick={aoFechar} disabled={salvando}>
            Voltar
          </Botao>
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar"}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}
