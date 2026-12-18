"use client";

import { useState } from "react";
import { trocarProfessoresSessao } from "@/services/calendario";
import type { ProfessorResumo, SessaoAula } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { ListaProfessores } from "./ListaProfessores";

type ProfessoresSessaoProps = {
  sessao: SessaoAula;
  professores: ProfessorResumo[];
  aoAlterar: () => void;
};

/** Troca o professor só desta aula (ex.: substituição por falta). A grade semanal não muda. */
export function ProfessoresSessao({ sessao, professores, aoAlterar }: ProfessoresSessaoProps) {
  const [aberto, setAberto] = useState(false);
  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  function abrir() {
    setSelecionados((sessao.professores ?? []).map((p) => p.id));
    setErro("");
    setAberto(true);
  }

  async function salvar() {
    if (selecionados.length === 0) {
      setErro("Escolha pelo menos um professor.");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      await trocarProfessoresSessao(sessao.id, selecionados);
      setAberto(false);
      aoAlterar();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível trocar os professores.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <Botao variante="contorno" tamanho="pequeno" onClick={abrir}>
        Professor
      </Botao>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo="Professores desta aula">
        <div className="flex flex-col gap-4">
          <p className="text-corpo-sm text-texto-secundario">
            {sessao.oficina.nome} · {sessao.turma.nome} · {sessao.horaInicio}–{sessao.horaFim}. Vale só para esta
            aula; para mudar todas as semanas, edite o horário na aba Horários.
          </p>
          <ListaProfessores professores={professores} selecionados={selecionados} aoMudar={setSelecionados} />
          {erro && <MensagemErro mensagem={erro} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setAberto(false)}>
              Cancelar
            </Botao>
            <Botao onClick={salvar} disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar"}
            </Botao>
          </div>
        </div>
      </Modal>
    </>
  );
}
