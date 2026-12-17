"use client";

import { useState } from "react";
import { useSWRConfig } from "swr";
import { api } from "@/services/api";

/** Escrita centralizada: atualiza o backend e invalida as chaves afetadas. */
export function useMutacaoApi<TEntrada, TSaida>(
  caminho: string,
  metodo: "POST" | "PUT" | "DELETE",
  invalidar: string[] = [],
) {
  const { mutate } = useSWRConfig();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");

  async function executar(dados?: TEntrada): Promise<TSaida> {
    setOcupado(true);
    setErro("");
    try {
      const resposta = await api<TSaida>(caminho, {
        method: metodo,
        ...(dados === undefined ? {} : { body: dados }),
      });
      await Promise.all(invalidar.map((chave) => mutate(chave)));
      return resposta;
    } catch (falha) {
      const mensagem = falha instanceof Error ? falha.message : "Falha ao salvar dados.";
      setErro(mensagem);
      throw falha;
    } finally {
      setOcupado(false);
    }
  }

  return { executar, ocupado, erro };
}
