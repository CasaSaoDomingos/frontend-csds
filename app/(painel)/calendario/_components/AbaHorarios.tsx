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
  const [erroAcao, setErroAcao] = useState("");

  async function desativar(id: string) {
    try {
      await desativarHorario(id);
      aoAlterar();
    } catch (err: unknown) {
      setErroAcao(err instanceof Error ? err.message : "Não foi possível desativar o horário.");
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
            <Botao variante="perigo" tamanho="pequeno" onClick={() => desativar(h.id)}>
              Desativar
            </Botao>
          )}
        </div>
      ),
    },
  ];

  if (carregando) return <Carregando mensagem="Carregando horários..." />;
  if (erro || erroAcao) return <MensagemErro mensagem={erro || erroAcao} />;
  if (!horarios || horarios.length === 0) return <EstadoVazio mensagem="Nenhum horário cadastrado." />;

  return (
    <Cartao>
      <Tabela colunas={colunas} dados={horarios} extrairChave={(item) => item.id} />
    </Cartao>
  );
}
