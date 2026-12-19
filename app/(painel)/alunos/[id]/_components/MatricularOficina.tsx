"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { FormularioMatricula } from "@/components/matriculas/FormularioMatricula";
import { Botao } from "@/components/ui/Botao";
import { Modal } from "@/components/ui/Modal";

type MatricularOficinaProps = {
  criancaId: string;
  aoMatricular: () => void;
};

/** Atalho da ficha: marca de uma vez as oficinas do aluno, sem sair da página. */
export function MatricularOficina({ criancaId, aoMatricular }: MatricularOficinaProps) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <Botao variante="contorno" tamanho="pequeno" icone={<Plus size={16} aria-hidden />} onClick={() => setAberto(true)}>
        Matricular em oficinas
      </Botao>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo="Matricular em oficinas">
        {/* Só existe com o modal aberto: cada abertura começa sem marcações. */}
        {aberto && (
          <FormularioMatricula
            criancaId={criancaId}
            aoCancelar={() => setAberto(false)}
            aoMatricular={aoMatricular}
            aoConcluir={() => setAberto(false)}
          />
        )}
      </Modal>
    </>
  );
}
