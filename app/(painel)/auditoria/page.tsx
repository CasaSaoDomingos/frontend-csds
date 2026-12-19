"use client";

import { useState, type FormEvent } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { listarAuditoria } from "@/services/auditoria";
import { listarUsuarios } from "@/services/usuarios";
import { listarDominios } from "@/services/dominios";
import { formatarDataHora } from "@/lib/datas";
import { ACOES_AUDITORIA, ENTIDADES_AUDITORIA } from "@/constants/auditoria";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import { Paginacao } from "@/components/ui/Paginacao";
import { Carregando } from "@/components/ui/Carregando";
import { MensagemErro } from "@/components/ui/MensagemErro";
import type { Auditoria as RegistroAuditoria } from "@/types/auditoria";
import { alteracoesLegiveis, descricaoLegivel } from "./_components/legivel";

const rotuloDe = (opcoes: { valor: string; rotulo: string }[], valor: string) =>
  opcoes.find((opcao) => opcao.valor === valor)?.rotulo ?? valor;

/** "Nome, Local e Ativa". */
const juntar = (itens: string[]) =>
  itens.length <= 1 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}`;

export default function Auditoria() {
  const [filtros, setFiltros] = useState("");
  const [pagina, setPagina] = useState(1);
  const { dados, erro, carregando } = useConsulta(["auditoria", filtros, pagina], () =>
    listarAuditoria(`${filtros}&page=${pagina}&limit=20`),
  );
  const { dados: usuarios, erro: erroUsuarios } = useConsulta("usuarios", listarUsuarios);
  // Escolaridade e tipo de moradia da ficha aparecem pelo nome, não pelo código.
  const { dados: dominios } = useConsulta("dominios", listarDominios);
  const nomesDosDominios = Object.fromEntries(
    [...(dominios?.escolaridades ?? []), ...(dominios?.tiposMoradia ?? [])].map((item) => [item.id, item.nome]),
  );

  function filtrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const params = new URLSearchParams();
    new FormData(evento.currentTarget).forEach((valor, chave) => {
      if (valor) params.set(chave, String(valor));
    });
    setFiltros(params.toString());
    setPagina(1);
  }

  const colunas: ColunaTabela<RegistroAuditoria>[] = [
    { chave: "data", cabecalho: "Data e hora", renderizar: (item) => formatarDataHora(item.createdAt) },
    { chave: "usuario", cabecalho: "Usuário", renderizar: (item) => item.usuario?.nome ?? "Desconhecido" },
    { chave: "acao", cabecalho: "Ação", renderizar: (item) => rotuloDe(ACOES_AUDITORIA, item.acao) },
    {
      chave: "entidade", cabecalho: "O que foi alterado", renderizar: (item) => {
        const nome = item.entidadeId ? item.nomes?.[item.entidadeId] : undefined;
        return (
          <div className="grid">
            <span>{rotuloDe(ENTIDADES_AUDITORIA, item.entidade)}</span>
            {nome && <span className="text-corpo-sm text-texto-secundario">{nome}</span>}
          </div>
        );
      },
    },
    {
      chave: "descricao", cabecalho: "Descrição e alterações", renderizar: (item) => {
        const linhas = alteracoesLegiveis(item.alteracoes, { ...nomesDosDominios, ...item.nomes });
        return (
          <div className="grid gap-1">
            <span>
              {item.descricao
                ? descricaoLegivel(item.descricao, { ...nomesDosDominios, ...item.nomes })
                : linhas.length ? `Alterou ${juntar(linhas.map((linha) => linha.campo))}.` : "—"}
            </span>
            {linhas.length > 0 && (
              <details>
                <summary className="cursor-pointer text-secundaria">Ver o que mudou</summary>
                <ul className="grid gap-1 pt-2">
                  {linhas.map((linha) => (
                    <li key={linha.chave} className="break-words">
                      <strong>{linha.campo}:</strong> {linha.texto}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4">
      <h1 className="text-titulo-pagina">Auditoria</h1>
      <form onSubmit={filtrar} className="flex flex-wrap items-end gap-3">
        <Select label="Usuário" name="usuarioId" placeholder="Todos" opcoes={(usuarios ?? []).map((usuario) => ({ valor: usuario.id, rotulo: usuario.nome }))} />
        <Select label="O que foi alterado" name="entidade" placeholder="Tudo" opcoes={ENTIDADES_AUDITORIA} />
        <Select label="Ação" name="acao" placeholder="Todas" opcoes={ACOES_AUDITORIA} />
        <Input label="De" name="de" type="date" />
        <Input label="Até" name="ate" type="date" />
        <Botao type="submit" variante="contorno">Filtrar</Botao>
      </form>
      {erroUsuarios && <MensagemErro mensagem={`Não foi possível carregar o filtro de usuários: ${erroUsuarios}`} />}
      {carregando ? <Carregando /> : erro ? <MensagemErro mensagem={erro} /> : !dados?.data.length ? (
        <p>Nenhum registro encontrado.</p>
      ) : <Tabela colunas={colunas} dados={dados.data} extrairChave={(item) => item.id} />}
      {dados && !erro && (
        <Paginacao paginaAtual={pagina} totalPaginas={dados.meta.totalPages} totalItens={dados.meta.total} itensPorPagina={20} nomeItens="registros" aoMudarPagina={setPagina} />
      )}
    </section>
  );
}
