"use client";

import { useState } from "react";
import { RotateCcw, UserX } from "lucide-react";
import { desativarAluno, reativarAluno } from "@/services/alunos";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

type SituacaoAlunoProps = {
  criancaId: string;
  nome: string;
  ativo: boolean;
  aoAlterar: () => void;
};

/** Desligar a criança do projeto (com confirmação) ou reativá-la. Só coordenação e admin. */
export function SituacaoAluno({ criancaId, nome, ativo, aoAlterar }: SituacaoAlunoProps) {
  const [aberto, setAberto] = useState(false);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function confirmar() {
    setSalvando(true);
    setErro("");
    try {
      if (ativo) await desativarAluno(criancaId);
      else await reativarAluno(criancaId);
      setAberto(false);
      aoAlterar();
    } catch (falha) {
      const mensagem = falha instanceof Error ? falha.message : "Não foi possível alterar a situação do aluno.";
      // A API só reativa uma ficha completa: quem foi cadastrado antes da ficha nova pode ter campos faltando.
      setErro(
        !ativo && mensagem.includes("obrigatório")
          ? `${mensagem} Complete a ficha em "Editar ficha" e tente de novo.`
          : mensagem,
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <Botao
        variante={ativo ? "fantasma" : "contorno"}
        icone={ativo ? <UserX size={16} aria-hidden /> : <RotateCcw size={16} aria-hidden />}
        onClick={() => {
          setErro("");
          setAberto(true);
        }}
      >
        {ativo ? "Desativar aluno" : "Reativar aluno"}
      </Botao>
      <Modal
        aberto={aberto}
        aoFechar={() => setAberto(false)}
        titulo={ativo ? "Desativar aluno" : "Reativar aluno"}
      >
        <div className="flex flex-col gap-4">
          <p className="text-corpo text-texto">
            {ativo
              ? `${nome} será desligado(a) do projeto: sai da lista de ativos e das próximas chamadas, e não pode ser matriculado(a) em oficinas. A ficha e todo o histórico continuam guardados.`
              : `${nome} volta a ser aluno(a) ativo(a) da Casa e a aparecer nas chamadas das oficinas em que continua matriculado(a).`}
          </p>
          {erro && <MensagemErro mensagem={erro} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setAberto(false)}>
              Cancelar
            </Botao>
            <Botao variante={ativo ? "perigo" : "primario"} onClick={confirmar} disabled={salvando}>
              {salvando ? "Salvando..." : ativo ? "Desativar" : "Reativar"}
            </Botao>
          </div>
        </div>
      </Modal>
    </>
  );
}
