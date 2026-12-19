"use client";

import { useState, type FormEvent } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { listarDominios, salvarDominio } from "@/services/dominios";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Carregando } from "@/components/ui/Carregando";
import type { Dominio } from "@/types/dominio";
import { ParametrosSistema } from "./_components/ParametrosSistema";

export default function Parametrizacoes() {
  const { dados, erro, carregando, recarregar } = useConsulta("dominios", listarDominios);
  const [tipo, setTipo] = useState("escolaridades");
  const [item, setItem] = useState<Dominio | null>(null);
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const escolaridade = tipo === "escolaridades";
  const lista = escolaridade ? dados?.escolaridades : dados?.tiposMoradia;

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    const nome = String(form.get("nome") ?? "").trim().replace(/\s+/g, " ");
    if (nome.length < 2) {
      setFalha("O nome precisa ter pelo menos 2 caracteres.");
      return;
    }
    // Mesma regra da API: o nome não se repete na lista, sem diferenciar maiúsculas.
    const repetido = lista?.find(
      (outro) => outro.id !== item?.id && outro.nome.toLocaleLowerCase("pt-BR") === nome.toLocaleLowerCase("pt-BR"),
    );
    if (repetido) {
      setFalha(`Já existe a opção "${repetido.nome}" nesta lista.`);
      return;
    }
    const dadosFormulario = escolaridade ? {
      nome,
      ordem: Number(form.get("ordem")),
      baixa: form.has("marca"),
    } : {
      nome,
      precaria: form.has("marca"),
    };
    setOcupado(true);
    setFalha("");
    try {
      await salvarDominio(tipo, item?.id, dadosFormulario);
      setItem(null);
      recarregar();
    } catch (falhaRecebida) {
      setFalha(falhaRecebida instanceof Error ? falhaRecebida.message : "Erro ao salvar parametrização.");
    } finally {
      setOcupado(false);
    }
  }

  const colunas: ColunaTabela<Dominio>[] = [
    { chave: "nome", cabecalho: "Nome", renderizar: (dominio) => dominio.nome },
    ...(escolaridade ? [{ chave: "ordem", cabecalho: "Ordem", renderizar: (dominio: Dominio) => dominio.ordem ?? "—" }] : []),
    {
      chave: "marcacao", cabecalho: "Classificação",
      renderizar: (dominio) => {
        const marcado = escolaridade ? dominio.baixa : dominio.precaria;
        return <Badge variante={marcado ? "aviso" : "neutro"}>{marcado ? (escolaridade ? "Baixa escolaridade" : "Moradia precária") : "Não marcado"}</Badge>;
      },
    },
    { chave: "acoes", cabecalho: "Ações", renderizar: (dominio) => <Botao variante="contorno" tamanho="pequeno" onClick={() => { setFalha(""); setItem(dominio); }}>Editar</Botao> },
  ];

  return (
    <section className="grid grid-cols-1 gap-4">
      <h1 className="text-titulo-pagina">Parametrizações</h1>
      <ParametrosSistema />
      <h2 className="text-titulo-cartao">Opções das listas</h2>
      <p>As marcações entram no cálculo do índice de vulnerabilidade social.</p>
      <div className="max-w-sm">
        <Select label="Categoria" value={tipo} onChange={(evento) => { setTipo(evento.target.value); setItem(null); setFalha(""); }} opcoes={[
          { valor: "escolaridades", rotulo: "Escolaridades" },
          { valor: "tipos-moradia", rotulo: "Tipos de moradia" },
        ]} />
      </div>
      <form key={tipo + (item?.id ?? "novo")} onSubmit={enviar} className="grid gap-3 rounded-cartao bg-superficie p-4 shadow-suave">
        <h2 className="text-titulo-cartao">{item ? "Editar registro" : "Novo registro"}</h2>
        <Input label="Nome" name="nome" defaultValue={item?.nome ?? ""} required />
        {escolaridade && <Input label="Ordem" name="ordem" type="number" min={0} max={1000} defaultValue={item?.ordem ?? 0} required />}
        <label className="flex items-center gap-2 text-corpo">
          <input type="checkbox" name="marca" defaultChecked={escolaridade ? item?.baixa : item?.precaria} />
          {escolaridade ? "Baixa escolaridade" : "Moradia precária"}
        </label>
        {falha && <MensagemErro mensagem={falha} />}
        <div className="flex gap-2">
          <Botao type="submit" disabled={ocupado}>{ocupado ? "Salvando..." : "Salvar"}</Botao>
          <Botao variante="contorno" onClick={() => { setItem(null); setFalha(""); }}>Novo</Botao>
        </div>
      </form>
      {carregando ? <Carregando /> : erro ? <MensagemErro mensagem={erro} /> : !lista?.length ? <p>Nenhum registro.</p> : (
        <Tabela colunas={colunas} dados={lista} extrairChave={(dominio) => dominio.id} />
      )}
    </section>
  );
}
