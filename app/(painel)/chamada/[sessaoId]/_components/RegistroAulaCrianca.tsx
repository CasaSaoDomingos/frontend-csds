"use client";

import { useState, type FormEvent } from "react";
import { NotebookPen } from "lucide-react";
import { formatarNumero } from "@/lib/numeros";
import { atualizarRegistroAula, criarRegistroAula, excluirRegistroAula } from "@/services/registrosAula";
import type { RegistroAula } from "@/types/registroAula";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

type RegistroAulaCriancaProps = {
  sessaoId: string;
  criancaId: string;
  nomeCrianca: string;
  registro: RegistroAula | undefined;
  /** Recebe o registro salvo, ou null quando foi excluído. */
  aoAlterar: (registro: RegistroAula | null) => void;
};

/** Nota e observação de uma criança nesta aula (um registro por criança e aula). */
export function RegistroAulaCrianca({ sessaoId, criancaId, nomeCrianca, registro, aoAlterar }: RegistroAulaCriancaProps) {
  const [aberto, setAberto] = useState(false);
  const [nota, setNota] = useState("");
  const [observacao, setObservacao] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  function abrir() {
    setNota(registro?.nota != null ? String(registro.nota) : "");
    setObservacao(registro?.observacao ?? "");
    setErro("");
    setAberto(true);
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const textoNota = nota.trim().replace(",", ".");
    const valorNota = textoNota === "" ? null : Number(textoNota);
    if (valorNota !== null && (Number.isNaN(valorNota) || valorNota < 0 || valorNota > 10)) {
      setErro("A nota vai de 0 a 10.");
      return;
    }
    const dados = { nota: valorNota, observacao: observacao.trim() || null };
    if (dados.nota === null && dados.observacao === null) {
      setErro("Informe a nota ou a observação.");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      const resposta = registro
        ? await atualizarRegistroAula(registro.id, dados)
        : await criarRegistroAula(sessaoId, criancaId, dados);
      aoAlterar(resposta.registro);
      setAberto(false);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível salvar o registro.");
    } finally {
      setSalvando(false);
    }
  }

  async function excluir() {
    if (!registro) return;
    setSalvando(true);
    setErro("");
    try {
      await excluirRegistroAula(registro.id);
      aoAlterar(null);
      setAberto(false);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível excluir o registro.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {registro && (
        <span className="text-corpo-sm text-texto-secundario">
          {registro.nota != null && <strong className="text-texto">Nota {formatarNumero(registro.nota)}</strong>}
          {registro.nota != null && registro.observacao && " • "}
          {registro.observacao}
        </span>
      )}
      <Botao variante="fantasma" tamanho="pequeno" icone={<NotebookPen size={16} aria-hidden />} onClick={abrir}>
        {registro ? "Editar registro" : "Nota ou observação"}
      </Botao>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo={`Registro da aula: ${nomeCrianca}`}>
        <form onSubmit={salvar} className="flex flex-col gap-4">
          <Input
            label="Nota (0 a 10, opcional)"
            inputMode="decimal"
            placeholder="Ex.: 8,5"
            value={nota}
            onChange={(e) => setNota(e.target.value)}
          />
          <AreaTexto
            label="Observação (opcional)"
            rows={4}
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
          />
          {erro && <MensagemErro mensagem={erro} />}
          <div className="flex flex-wrap justify-between gap-2">
            {registro ? (
              <Botao variante="perigo" onClick={excluir} disabled={salvando}>
                Excluir
              </Botao>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <Botao variante="contorno" onClick={() => setAberto(false)}>
                Cancelar
              </Botao>
              <Botao type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar"}
              </Botao>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
