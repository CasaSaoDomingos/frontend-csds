"use client";

/** Controla consultas assíncronas, carregamento, erros e recarregamento. */
import { useEffect, useState } from "react";
export function useConsulta24<T>(buscar: () => Promise<T>) {
    const [dados, setDados] = useState<T | null>(null);
    const [erro, setErro] = useState("");
    const [versao, setVersao] = useState(0);
    const [concluida, setConcluida] = useState(-1);
    useEffect(() => {
        let ativo = true;
        buscar().then(d => {
            if (ativo) {
                setDados(d);
                setErro("");
            }
        }).catch(e => {
            if (ativo)
                setErro((e as Error).message);
        }).finally(() => {
            if (ativo)
                setConcluida(versao);
        });
        return () => {
            ativo = false;
        };
    }, [
        buscar,
        versao
    ]);
    return {
        dados,
        erro,
        carregando: concluida !== versao,
        recarregar: () => setVersao(v => v + 1)
    };
}
