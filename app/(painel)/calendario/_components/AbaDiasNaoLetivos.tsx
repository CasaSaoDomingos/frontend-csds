"use client";

import { useState } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { formatarData } from "@/lib/datas";
import { listarDiasNaoLetivos, removerDiaNaoLetivo } from "@/services/calendario";
import type { DiaNaoLetivo } from "@/types/calendario";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";

type AbaDiasNaoLetivosProps = {
  /** Chamado depois de remover, para a página recarregar a aba. */
  aoAlterar: () => void;
};

/** Aba "Dias não letivos": feriados e recessos, em que não são geradas aulas. */
export function AbaDiasNaoLetivos({ aoAlterar }: AbaDiasNaoLetivosProps) {
  const { dados: dias, erro, carregando } = useConsulta("dias-nao-letivos", listarDiasNaoLetivos);
  const [erroAcao, setErroAcao] = useState("");

  async function remover(id: string) {
    try {
      await removerDiaNaoLetivo(id);
      aoAlterar();
    } catch (err: unknown) {
      setErroAcao(err instanceof Error ? err.message : "Não foi possível remover o dia não letivo.");
    }
  }

  const colunas: ColunaTabela<DiaNaoLetivo>[] = [
    {
      chave: "data",
      cabecalho: "Data",
      renderizar: (d) => <span className="font-bold">{formatarData(d.data)}</span>,
    },
    { chave: "descricao", cabecalho: "Descrição", renderizar: (d) => d.descricao },
    { chave: "turma", cabecalho: "Turma", renderizar: (d) => d.turma?.nome ?? "Todas as turmas" },
    {
      chave: "acoes",
      cabecalho: "Ações",
      renderizar: (d) => (
        <Botao variante="perigo" tamanho="pequeno" onClick={() => remover(d.id)}>
          Remover
        </Botao>
      ),
    },
  ];

  if (carregando) return <Carregando mensagem="Carregando dias não letivos..." />;
  if (erro || erroAcao) return <MensagemErro mensagem={erro || erroAcao} />;
  if (!dias || dias.length === 0) return <EstadoVazio mensagem="Nenhum dia não letivo cadastrado." />;

  return (
    <Cartao>
      <Tabela colunas={colunas} dados={dias} extrairChave={(item) => item.id} />
    </Cartao>
  );
}
