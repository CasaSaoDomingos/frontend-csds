"use client";

import { useState, type FormEvent } from "react";
import { paraIsoLocal } from "@/lib/datas";
import { atualizarMeta } from "@/services/nutricao";
import type { EdicaoMeta, MetaNutricional } from "@/types/nutricao";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

type EditarMetaProps = {
  meta: MetaNutricional;
  aoFechar: () => void;
  /** Chamado depois de salvar: recarregue a lista, que traz o progresso calculado com o valor novo. */
  aoSalvar: () => void;
};

/**
 * Modal "Editar meta": ajusta o valor-alvo, o prazo e a observação de uma meta em andamento,
 * sem encerrar e criar outra. O formulário começa com os valores atuais: monte o modal só
 * quando for abrir. Só vai para a API o que mudou.
 */
export function EditarMeta({ meta, aoFechar, aoSalvar }: EditarMetaProps) {
  const [falha, setFalha] = useState("");
  const [salvando, setSalvando] = useState(false);

  const hoje = paraIsoLocal(new Date());
  const prazoAtual = meta.prazo.slice(0, 10);
  const ehPeso = meta.tipo === "PESO";

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    const valorAlvo = Number(form.get("valorAlvo"));
    const prazo = String(form.get("prazo"));
    const observacao = String(form.get("observacao")).trim();

    const mudancas: EdicaoMeta = {};
    if (valorAlvo !== meta.valorAlvo) mudancas.valorAlvo = valorAlvo;
    if (prazo !== prazoAtual) mudancas.prazo = prazo;
    if (observacao !== (meta.observacao ?? "")) mudancas.observacao = observacao;
    if (Object.keys(mudancas).length === 0) {
      aoFechar();
      return;
    }

    setSalvando(true);
    setFalha("");
    try {
      await atualizarMeta(meta.id, mudancas);
      aoSalvar();
    } catch (e) {
      // Ex.: "O prazo não pode estar no passado." ou o valor fora da faixa do tipo.
      setFalha(e instanceof Error ? e.message : "Não foi possível salvar a meta.");
      setSalvando(false);
    }
  }

  return (
    <Modal aberto aoFechar={aoFechar} titulo={`Editar meta de ${ehPeso ? "peso" : "IMC"}`}>
      <form onSubmit={salvar} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {ehPeso ? (
            <Input
              label="Peso-alvo (kg)"
              name="valorAlvo"
              type="number"
              step="0.01"
              min="2"
              max="200"
              defaultValue={meta.valorAlvo}
              required
            />
          ) : (
            <Input
              label="IMC-alvo"
              name="valorAlvo"
              type="number"
              step="0.1"
              min="8"
              max="60"
              defaultValue={meta.valorAlvo}
              required
            />
          )}
          {/* Com o prazo vencido, o campo aceita a data antiga para dar para mudar só o valor-alvo. */}
          <Input
            label="Prazo"
            name="prazo"
            type="date"
            min={meta.prazoVencido ? undefined : hoje}
            defaultValue={prazoAtual}
            required
          />
        </div>
        {meta.prazoVencido && (
          <p className="text-corpo-sm text-texto-secundario">
            O prazo já venceu. Para estender, escolha uma data a partir de hoje.
          </p>
        )}
        <AreaTexto
          label="Observação"
          name="observacao"
          rows={2}
          maxLength={2000}
          defaultValue={meta.observacao ?? ""}
        />
        <p className="text-corpo-sm text-texto-secundario">
          O tipo da meta e o valor inicial não mudam. O progresso passa a ser calculado com o valor-alvo novo.
        </p>
        {falha && <MensagemErro mensagem={falha} />}
        <div className="flex justify-end gap-2">
          <Botao variante="contorno" onClick={aoFechar} disabled={salvando}>
            Cancelar
          </Botao>
          <Botao type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar"}
          </Botao>
        </div>
      </form>
    </Modal>
  );
}
