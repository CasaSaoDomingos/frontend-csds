"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Filtro de uma lista que pode chegar pela URL, por exemplo `/relatos?status=NOVO` vindo de um
 * cartão do painel. A URL só define o valor inicial; depois o filtro muda pela tela.
 * Com `aceitos`, um valor fora da lista é ignorado.
 */
export function useFiltroDaUrl<T extends string>(nome: string, padrao: T, aceitos?: readonly T[]) {
  const parametros = useSearchParams();
  return useState<T>(() => {
    const valor = parametros.get(nome);
    if (valor === null || (aceitos && !aceitos.includes(valor as T))) return padrao;
    return valor as T;
  });
}
