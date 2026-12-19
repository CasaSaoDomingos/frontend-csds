"use client";

import { useState } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { criarMatricula, listarMatriculas, listarOficinasAtivasParaMatricula } from "@/services/matriculas";
import type { StatusMatricula } from "@/types/matricula";

/** Situação do aluno em cada oficina: sem matrícula ou com a matrícula no status atual. */
export type SituacaoNaOficina = "DISPONIVEL" | StatusMatricula;

export type OficinaParaMatricula = { id: string; nome: string; situacao: SituacaoNaOficina };

export type ResultadoMatricula = { oficinaId: string; nome: string; ok: boolean; mensagem?: string };

/**
 * Dados e ações para matricular um aluno em várias oficinas de uma vez: as oficinas ativas,
 * a situação do aluno em cada uma, as marcadas e o envio (uma matrícula por oficina).
 */
export function useMatricularEmOficinas(criancaId: string) {
  const oficinas = useConsulta("oficinas-matricula", listarOficinasAtivasParaMatricula);
  const matriculas = useConsulta(["matriculas-aluno", criancaId], () =>
    listarMatriculas({ criancaId, limit: 100 }),
  );
  const [selecionadas, setSelecionadas] = useState<string[]>([]);
  const [resultados, setResultados] = useState<ResultadoMatricula[]>([]);
  const [salvando, setSalvando] = useState(false);

  const statusPorOficina = new Map((matriculas.dados?.data ?? []).map((m) => [m.oficina.id, m.status]));
  const opcoes: OficinaParaMatricula[] = (oficinas.dados ?? [])
    .map((oficina) => ({
      id: oficina.id,
      nome: oficina.nome,
      situacao: statusPorOficina.get(oficina.id) ?? ("DISPONIVEL" as const),
    }))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  function alternar(oficinaId: string) {
    setSelecionadas((atuais) =>
      atuais.includes(oficinaId) ? atuais.filter((id) => id !== oficinaId) : [...atuais, oficinaId],
    );
  }

  /** Matricula nas marcadas, uma por vez. As que falharem continuam marcadas, com o motivo. */
  async function matricular(): Promise<ResultadoMatricula[]> {
    setSalvando(true);
    const lista: ResultadoMatricula[] = [];
    for (const oficinaId of selecionadas) {
      const nome = opcoes.find((o) => o.id === oficinaId)?.nome ?? "Oficina";
      try {
        await criarMatricula({ criancaId, oficinaId });
        lista.push({ oficinaId, nome, ok: true });
      } catch (falha) {
        // A API explica o motivo: idade fora da faixa, limite de oficinas...
        const mensagem = falha instanceof Error ? falha.message : "Não foi possível matricular.";
        lista.push({ oficinaId, nome, ok: false, mensagem });
      }
    }
    setResultados(lista);
    setSelecionadas(lista.filter((r) => !r.ok).map((r) => r.oficinaId));
    matriculas.recarregar();
    setSalvando(false);
    return lista;
  }

  return {
    opcoes,
    carregando: oficinas.carregando || matriculas.carregando,
    erro: oficinas.erro || matriculas.erro,
    selecionadas,
    alternar,
    resultados,
    salvando,
    matricular,
  };
}
