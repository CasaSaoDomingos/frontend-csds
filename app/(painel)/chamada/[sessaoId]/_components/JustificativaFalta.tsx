"use client";

import { useState, type FormEvent } from "react";
import { STATUS_JUSTIFICATIVA } from "@/constants/justificativas";
import { justificarFalta } from "@/services/justificativas";
import type { JustificativaResumo } from "@/types/justificativa";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

type JustificativaFaltaProps = {
  presencaId: string;
  nomeCrianca: string;
  justificativa: JustificativaResumo | null | undefined;
  /** Coordenação e admin alteram mesmo depois de avaliada. */
  ehCoordenacao: boolean;
  aoSalvar: (justificativa: JustificativaResumo) => void;
};

/** Selo da justificativa e botão para justificar a falta de uma criança na chamada. */
export function JustificativaFalta({
  presencaId,
  nomeCrianca,
  justificativa,
  ehCoordenacao,
  aoSalvar,
}: JustificativaFaltaProps) {
  const [aberto, setAberto] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const avaliada = justificativa && justificativa.status !== "PENDENTE";
  const podeEditar = !avaliada || ehCoordenacao;

  function abrir() {
    setMotivo(justificativa?.motivo ?? "");
    setErro("");
    setAberto(true);
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const texto = motivo.trim();
    if (texto.length < 3) {
      setErro("Escreva o motivo da falta (pelo menos 3 caracteres).");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      const resposta = await justificarFalta(presencaId, texto);
      aoSalvar(resposta.justificativa);
      setAberto(false);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível salvar a justificativa.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {justificativa && (
        <Badge variante={STATUS_JUSTIFICATIVA[justificativa.status].variante}>
          {STATUS_JUSTIFICATIVA[justificativa.status].rotulo}
        </Badge>
      )}
      {podeEditar && (
        <Botao variante="fantasma" tamanho="pequeno" onClick={abrir}>
          {justificativa ? "Editar justificativa" : "Justificar falta"}
        </Botao>
      )}
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo={`Justificar falta: ${nomeCrianca}`}>
        <form onSubmit={salvar} className="flex flex-col gap-4">
          <AreaTexto
            label="Motivo da falta"
            ajuda={
              avaliada
                ? "Salvar de novo volta a justificativa para pendente de avaliação."
                : "A coordenação aprova ou rejeita a justificativa."
            }
            rows={4}
            maxLength={1000}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            required
          />
          {erro && <MensagemErro mensagem={erro} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setAberto(false)}>
              Cancelar
            </Botao>
            <Botao type="submit" disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar justificativa"}
            </Botao>
          </div>
        </form>
      </Modal>
    </div>
  );
}
