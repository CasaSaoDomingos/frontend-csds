"use client";

import { useState, type FormEvent } from "react";
import { paraIsoLocal } from "@/lib/datas";
import { criarDiaNaoLetivo } from "@/services/calendario";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select, type OpcaoSelect } from "@/components/ui/Select";

type ModalDiaNaoLetivoProps = {
  opcoesTurmas: OpcaoSelect[];
  aoFechar: () => void;
  aoSalvar: () => void;
};

/** Feriado ou recesso: nesse dia não são geradas aulas (de todas as turmas ou de uma só). */
export function ModalDiaNaoLetivo({ opcoesTurmas, aoFechar, aoSalvar }: ModalDiaNaoLetivoProps) {
  const [data, setData] = useState(() => paraIsoLocal(new Date()));
  const [descricao, setDescricao] = useState("");
  const [turmaId, setTurmaId] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function criar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!data || !descricao.trim()) {
      setErro("Informe a data e a descrição.");
      return;
    }

    setSalvando(true);
    setErro("");

    try {
      await criarDiaNaoLetivo({ data, descricao: descricao.trim(), turmaId: turmaId || undefined });
      aoSalvar();
    } catch (err: unknown) {
      setErro(err instanceof Error ? err.message : "Não foi possível cadastrar o dia não letivo.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo="Novo dia não letivo">
      <form onSubmit={criar} className="space-y-4">
        {erro && <MensagemErro mensagem={erro} />}

        <Input label="Data" type="date" value={data} onChange={(e) => setData(e.target.value)} required />

        <Input
          label="Descrição (feriado, recesso...)"
          type="text"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          required
        />

        <Select
          label="Turma (opcional)"
          placeholder="Todas as turmas"
          opcoes={opcoesTurmas}
          value={turmaId}
          onChange={(e) => setTurmaId(e.target.value)}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Botao variante="contorno" onClick={aoFechar} disabled={salvando}>
            Cancelar
          </Botao>
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Cadastrar"}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}
