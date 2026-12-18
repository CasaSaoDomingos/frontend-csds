"use client";

import { useState, type FormEvent } from "react";
import { ArrowRightLeft } from "lucide-react";
import { transferirAluno } from "@/services/alunos";
import { listarTurmas } from "@/services/turmas";
import type { Turma } from "@/types/turma";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";

type TransferirTurmaProps = {
  criancaId: string;
  turmaAtualId: string | null;
  aoTransferir: () => void;
};

/** Botão da ficha que muda a criança de turma (Manhã, Tarde...). Só coordenação e admin. */
export function TransferirTurma({ criancaId, turmaAtualId, aoTransferir }: TransferirTurmaProps) {
  const [aberto, setAberto] = useState(false);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [turmaId, setTurmaId] = useState("");
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function abrir() {
    setAberto(true);
    setTurmaId("");
    setMotivo("");
    setErro("");
    setCarregando(true);
    try {
      setTurmas(await listarTurmas());
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível carregar as turmas.");
    } finally {
      setCarregando(false);
    }
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!turmaId) {
      setErro("Escolha a nova turma.");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      await transferirAluno(criancaId, { turmaId, motivo: motivo.trim() || undefined });
      setAberto(false);
      aoTransferir();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível transferir.");
    } finally {
      setSalvando(false);
    }
  }

  const disponiveis = turmas.filter((turma) => turma.ativa && turma.id !== turmaAtualId);

  return (
    <>
      <Botao variante="contorno" icone={<ArrowRightLeft size={16} aria-hidden />} onClick={abrir}>
        {turmaAtualId ? "Transferir de turma" : "Definir turma"}
      </Botao>
      <Modal
        aberto={aberto}
        aoFechar={() => setAberto(false)}
        titulo={turmaAtualId ? "Transferir de turma" : "Definir turma"}
      >
        <form onSubmit={salvar} className="flex flex-col gap-4">
          {carregando ? (
            <p className="text-corpo-sm text-texto-secundario">Carregando turmas...</p>
          ) : disponiveis.length === 0 && !erro ? (
            <p className="text-corpo-sm text-texto-secundario">Não há outra turma ativa.</p>
          ) : (
            <Select
              label="Nova turma"
              placeholder="Selecione a turma"
              value={turmaId}
              onChange={(e) => setTurmaId(e.target.value)}
              opcoes={disponiveis.map((turma) => ({ valor: turma.id, rotulo: turma.nome }))}
              required
            />
          )}
          <AreaTexto
            label="Motivo (opcional)"
            ajuda="Fica no histórico de transferências da criança."
            maxLength={500}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
          />
          {erro && <MensagemErro mensagem={erro} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setAberto(false)}>
              Cancelar
            </Botao>
            <Botao type="submit" disabled={salvando || carregando || disponiveis.length === 0}>
              {salvando ? "Salvando..." : "Confirmar"}
            </Botao>
          </div>
        </form>
      </Modal>
    </>
  );
}
