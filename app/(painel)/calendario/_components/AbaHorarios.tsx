"use client";

import { useState } from "react";
import { nomeDiaSemana } from "@/constants/diasSemana";
import { useConsulta } from "@/hooks/useConsulta";
import { formatarData } from "@/lib/datas";
import { desativarHorario, listarHorarios } from "@/services/calendario";
import type { HorarioAula } from "@/types/calendario";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";

type AbaHorariosProps = {
  /** Abre o modal de edição (ele fica na página, junto do botão "Novo horário"). */
  aoEditar: (horario: HorarioAula) => void;
  /** Chamado depois de desativar, para a página recarregar a aba. */
  aoAlterar: () => void;
};

/** Aba "Horários": cada oficina agendada, por dia da semana, com o período em que tem aula. */
export function AbaHorarios({ aoEditar, aoAlterar }: AbaHorariosProps) {
  const { dados: horarios, erro, carregando } = useConsulta("horarios", listarHorarios);
  const [paraDesativar, setParaDesativar] = useState<HorarioAula | null>(null);
  const [desativando, setDesativando] = useState(false);
  const [erroAcao, setErroAcao] = useState("");

  async function confirmarDesativacao() {
    if (!paraDesativar) return;
    setDesativando(true);
    setErroAcao("");
    try {
      await desativarHorario(paraDesativar.id);
      setParaDesativar(null);
      aoAlterar();
    } catch (err: unknown) {
      setErroAcao(err instanceof Error ? err.message : "Não foi possível desativar o horário.");
    } finally {
      setDesativando(false);
    }
  }

  const colunas: ColunaTabela<HorarioAula>[] = [
    {
      chave: "oficina",
      cabecalho: "Oficina",
      renderizar: (h) => <span className="font-bold">{h.oficina.nome}</span>,
    },
    { chave: "turma", cabecalho: "Turma", renderizar: (h) => h.turma.nome },
    {
      chave: "dia",
      cabecalho: "Dia e horário",
      renderizar: (h) => `${nomeDiaSemana(h.diaSemana)}, ${h.horaInicio} às ${h.horaFim}`,
    },
    {
      chave: "periodo",
      cabecalho: "Período",
      renderizar: (h) =>
        h.vigenteAte
          ? `${formatarData(h.vigenteDe)} a ${formatarData(h.vigenteAte)}`
          : `A partir de ${formatarData(h.vigenteDe)}`,
    },
    {
      chave: "professores",
      cabecalho: "Professores",
      renderizar: (h) => (h.professores.length > 0 ? h.professores.map((p) => p.nome).join(", ") : "—"),
    },
    {
      chave: "status",
      cabecalho: "Status",
      renderizar: (h) => <Badge variante={h.ativo ? "sucesso" : "neutro"}>{h.ativo ? "Ativo" : "Inativo"}</Badge>,
    },
    {
      chave: "acoes",
      cabecalho: "Ações",
      renderizar: (h) => (
        <div className="flex flex-wrap gap-2">
          <Botao variante="contorno" tamanho="pequeno" onClick={() => aoEditar(h)}>
            Editar
          </Botao>
          {h.ativo && (
            <Botao
              variante="perigo"
              tamanho="pequeno"
              onClick={() => {
                setErroAcao("");
                setParaDesativar(h);
              }}
            >
              Desativar
            </Botao>
          )}
        </div>
      ),
    },
  ];

  if (carregando) return <Carregando mensagem="Carregando horários..." />;
  if (erro) return <MensagemErro mensagem={erro} />;
  if (!horarios || horarios.length === 0) return <EstadoVazio mensagem="Nenhum horário cadastrado." />;

  return (
    <>
      <Cartao>
        <Tabela colunas={colunas} dados={horarios} extrairChave={(item) => item.id} />
      </Cartao>

      <Modal aberto={Boolean(paraDesativar)} aoFechar={() => setParaDesativar(null)} titulo="Desativar horário">
        <div className="space-y-4">
          {erroAcao && <MensagemErro mensagem={erroAcao} />}
          <p className="text-corpo text-texto">
            Tem certeza que deseja desativar o horário de <strong>{paraDesativar?.oficina.nome}</strong> (
            {paraDesativar?.turma.nome}, {paraDesativar && nomeDiaSemana(paraDesativar.diaSemana).toLowerCase()},{" "}
            {paraDesativar?.horaInicio} às {paraDesativar?.horaFim})? As próximas aulas deste horário que ainda não
            tiveram chamada saem do calendário. As aulas que já aconteceram continuam guardadas.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Botao type="button" variante="contorno" onClick={() => setParaDesativar(null)} disabled={desativando}>
              Cancelar
            </Botao>
            <Botao type="button" variante="perigo" onClick={() => void confirmarDesativacao()} disabled={desativando}>
              {desativando ? "Desativando..." : "Confirmar desativação"}
            </Botao>
          </div>
        </div>
      </Modal>
    </>
  );
}
