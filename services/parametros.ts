import { api } from "@/services/api";
import type { AtualizarParametros, ParametrosSistema } from "@/types/parametros";

export async function buscarParametros() {
  const resposta = await api<{ parametros: ParametrosSistema }>("/configuracoes/parametrizacoes");
  return resposta.parametros;
}

export async function salvarParametros(dados: AtualizarParametros) {
  const resposta = await api<{ parametros: ParametrosSistema }>("/configuracoes/parametrizacoes", {
    method: "PUT",
    body: dados,
  });
  return resposta.parametros;
}
