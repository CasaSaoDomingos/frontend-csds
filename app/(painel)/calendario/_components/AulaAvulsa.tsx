"use client";

import { useState, type FormEvent } from "react";
import { CalendarPlus } from "lucide-react";
import { criarSessaoAvulsa } from "@/services/calendario";
import type { OpcaoSimples, ProfessorResumo } from "@/types/calendario";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { ListaProfessores } from "./ListaProfessores";

type AulaAvulsaProps = {
  oficinas: OpcaoSimples[];
  turmas: OpcaoSimples[];
  professores: ProfessorResumo[];
  aoCriar: () => void;
};

/** Botão "Aula avulsa": cria uma aula fora da grade (reposição, evento, aula extra). */
export function AulaAvulsa({ oficinas, turmas, professores, aoCriar }: AulaAvulsaProps) {
  const [aberto, setAberto] = useState(false);
  const [oficinaId, setOficinaId] = useState("");
  const [turmaId, setTurmaId] = useState("");
  const [data, setData] = useState("");
  const [horaInicio, setHoraInicio] = useState("08:00");
  const [horaFim, setHoraFim] = useState("09:00");
  const [professorIds, setProfessorIds] = useState<string[]>([]);
  const [observacao, setObservacao] = useState("");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  function abrir() {
    setOficinaId("");
    setTurmaId("");
    setData("");
    setHoraInicio("08:00");
    setHoraFim("09:00");
    setProfessorIds([]);
    setObservacao("");
    setErro("");
    setAberto(true);
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (horaFim <= horaInicio) {
      setErro("O horário final precisa ser depois do inicial.");
      return;
    }
    setSalvando(true);
    setErro("");
    try {
      await criarSessaoAvulsa({
        oficinaId,
        turmaId,
        data,
        horaInicio,
        horaFim,
        professorIds,
        observacao: observacao.trim() || undefined,
      });
      setAberto(false);
      aoCriar();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível criar a aula.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <Botao variante="contorno" icone={<CalendarPlus size={20} aria-hidden />} onClick={abrir}>
        Aula avulsa
      </Botao>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo="Nova aula avulsa">
        <form onSubmit={salvar} className="flex flex-col gap-4">
          <p className="text-corpo-sm text-texto-secundario">
            Para uma aula fora da grade semanal, como reposição ou evento. A chamada funciona igual às outras aulas.
          </p>
          <Select
            label="Oficina"
            placeholder="Selecione"
            opcoes={oficinas.map((o) => ({ valor: o.id, rotulo: o.nome }))}
            value={oficinaId}
            onChange={(e) => setOficinaId(e.target.value)}
            required
          />
          <Select
            label="Turma"
            placeholder="Selecione"
            opcoes={turmas.map((t) => ({ valor: t.id, rotulo: t.nome }))}
            value={turmaId}
            onChange={(e) => setTurmaId(e.target.value)}
            required
          />
          <Input label="Data" type="date" value={data} onChange={(e) => setData(e.target.value)} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Início" type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} required />
            <Input label="Fim" type="time" value={horaFim} onChange={(e) => setHoraFim(e.target.value)} required />
          </div>
          <ListaProfessores professores={professores} selecionados={professorIds} aoMudar={setProfessorIds} />
          <AreaTexto
            label="Observação (opcional)"
            rows={2}
            maxLength={500}
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
          />
          {erro && <MensagemErro mensagem={erro} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setAberto(false)}>
              Cancelar
            </Botao>
            <Botao type="submit" disabled={salvando}>
              {salvando ? "Criando..." : "Criar aula"}
            </Botao>
          </div>
        </form>
      </Modal>
    </>
  );
}
