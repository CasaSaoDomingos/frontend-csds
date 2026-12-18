"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { criarMatricula, listarOficinasAtivasParaMatricula } from "@/services/matriculas";
import type { OpcaoOficinaMatricula } from "@/types/matricula";
import { Botao } from "@/components/ui/Botao";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";

type MatricularOficinaProps = {
  criancaId: string;
  /** Oficinas em que a criança já tem matrícula ativa ou pausada: não aparecem na lista. */
  oficinasDaCrianca: string[];
  aoMatricular: () => void;
};

/** Atalho da ficha: matricula a criança numa oficina sem sair da página. */
export function MatricularOficina({ criancaId, oficinasDaCrianca, aoMatricular }: MatricularOficinaProps) {
  const [aberto, setAberto] = useState(false);
  const [oficinas, setOficinas] = useState<OpcaoOficinaMatricula[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [oficinaId, setOficinaId] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function abrir() {
    setAberto(true);
    setOficinaId("");
    setErro("");
    setCarregando(true);
    try {
      setOficinas(await listarOficinasAtivasParaMatricula());
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível carregar as oficinas.");
    } finally {
      setCarregando(false);
    }
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!oficinaId) {
      setErro("Escolha a oficina.");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      await criarMatricula({ criancaId, oficinaId });
      setAberto(false);
      aoMatricular();
    } catch (falha) {
      // A API explica o motivo: idade fora da faixa, limite de oficinas, matrícula repetida...
      setErro(falha instanceof Error ? falha.message : "Não foi possível matricular.");
    } finally {
      setSalvando(false);
    }
  }

  const disponiveis = oficinas.filter((oficina) => !oficinasDaCrianca.includes(oficina.id));

  return (
    <>
      <Botao variante="contorno" tamanho="pequeno" icone={<Plus size={16} aria-hidden />} onClick={abrir}>
        Matricular em oficina
      </Botao>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo="Matricular em oficina">
        <form onSubmit={salvar} className="flex flex-col gap-4">
          {carregando ? (
            <p className="text-corpo-sm text-texto-secundario">Carregando oficinas...</p>
          ) : disponiveis.length === 0 && !erro ? (
            <p className="text-corpo-sm text-texto-secundario">
              Não há outra oficina ativa para matricular esta criança.
            </p>
          ) : (
            <Select
              label="Oficina"
              placeholder="Selecione a oficina"
              value={oficinaId}
              onChange={(e) => setOficinaId(e.target.value)}
              opcoes={disponiveis.map((oficina) => ({ valor: oficina.id, rotulo: oficina.nome }))}
              required
            />
          )}
          {erro && <MensagemErro mensagem={erro} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setAberto(false)}>
              Cancelar
            </Botao>
            <Botao type="submit" disabled={salvando || carregando || disponiveis.length === 0}>
              {salvando ? "Matriculando..." : "Matricular"}
            </Botao>
          </div>
        </form>
      </Modal>
    </>
  );
}
