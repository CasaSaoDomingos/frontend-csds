"use client";

import { useEffect, useState } from "react";

/** Executa consultas assíncronas e permite recarregar os dados após mutações. */
export function useConsulta<T>(buscar: () => Promise<T>) {
  const [dados, setDados] = useState<T | null>(null);
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);
  const [concluida, setConcluida] = useState(-1);

  useEffect(() => {
    let ativo = true;
    buscar()
      .then((resultado) => {
        if (ativo) {
          setDados(resultado);
          setErro("");
        }
      })
      .catch((falha: unknown) => {
        if (ativo) setErro(falha instanceof Error ? falha.message : "Falha na consulta.");
      })
      .finally(() => {
        if (ativo) setConcluida(versao);
      });
    return () => { ativo = false; };
  }, [buscar, versao]);

  return { dados, erro, carregando: concluida !== versao, recarregar: () => setVersao((atual) => atual + 1) };
}
