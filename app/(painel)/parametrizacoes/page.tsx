"use client";

/** Gerencia escolaridades e tipos de moradia usados no índice de vulnerabilidade. */
import { useState, type FormEvent } from "react";
import { useConsulta24 } from "@/hooks/useConsulta24";
import { listarDominios, salvarDominio } from "@/services/dominios";
import type { Dominio } from "@/types/dominio";
export default function Parametrizacoes() {
    // Consulta os dados e acompanha os estados de carregamento e erro.
    const { dados, erro, carregando, recarregar } = useConsulta24(listarDominios);
    const [tipo, setTipo] = useState("escolaridades");
    const [item, setItem] = useState<Dominio | null>(null);
    const [falha, setFalha] = useState("");
    const [ocupado, setOcupado] = useState(false);
    // Prepara e envia os dados; trata o resultado e os erros da operação.
    async function enviar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setOcupado(true);
        setFalha("");
        try {
            await salvarDominio(tipo, item?.id, {
                nome: f.get("nome"),
                ...(tipo === "escolaridades" ? {
                    ordem: Number(f.get("ordem")),
                    baixa: f.has("marca")
                } : { precaria: f.has("marca") })
            });
            setItem(null);
            recarregar();
        }
        catch (e) {
            setFalha((e as Error).message);
        }
        finally {
            setOcupado(false);
        }
    }
    const lista = tipo === "escolaridades" ? dados?.escolaridades : dados?.tiposMoradia;
    return <section className="grid gap-4">
      <h1 className="text-titulo-pagina">Parametrizações</h1>
      <p>As marcações entram no cálculo do índice de vulnerabilidade social.</p>
      <select
          value={tipo}
          onChange={e => {
        setTipo(e.target.value);
        setItem(null);
    }}
        >
        <option value="escolaridades">Escolaridades</option>
        <option value="tipos-moradia">Tipos de moradia</option>
      </select>
      <form
          key={tipo + (item?.id ?? "novo")}
          onSubmit={enviar}
          className="grid gap-2 bg-superficie p-4"
        >
        <label>Nome<input
            name="nome"
            defaultValue={item?.nome}
            required
          /></label>
        {tipo === "escolaridades" && <label>Ordem<input
            name="ordem"
            type="number"
            min="0"
            max="1000"
            defaultValue={item?.ordem ?? 0}
          /></label>}
        <label>
          <input
            type="checkbox"
            name="marca"
            defaultChecked={tipo === "escolaridades" ? item?.baixa : item?.precaria}
          />
          {tipo === "escolaridades" ? "Conta como baixa escolaridade" : "Moradia precária"}
        </label>
        <button disabled={ocupado}>Salvar</button>
        <button
            type="button"
            onClick={() => setItem(null)}
          >Novo</button>
      </form>
      {falha && <p role="alert">
        {falha}
      </p>}
      {carregando ? <p>Carregando...</p> : erro ? <p>
        {erro}
      </p> : !lista?.length ? <p>Nenhum registro.</p> : lista.map(i => <div
          key={i.id}
          className="bg-superficie p-3"
        >{i.nome} — {i.ordem} — {i.baixa || i.precaria ? "Marcado" : "Não marcado"} <button onClick={() => setItem(i)}>Editar</button></div>)}
    </section>;
}
