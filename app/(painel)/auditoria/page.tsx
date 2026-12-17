"use client";

import { useCallback, useState, type FormEvent } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { listarAuditoria } from "@/services/auditoria";
import { listarUsuarios } from "@/services/usuarios";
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

export default function Auditoria() {
  const [filtros, setFiltros] = useState("");
  const [pagina, setPagina] = useState(1);
  const buscar = useCallback(
    () => listarAuditoria(`${filtros}&page=${pagina}&limit=20`),
    [filtros, pagina],
  );
  const { dados, erro, carregando } = useConsulta(buscar);
  const { dados: usuarios, erro: erroUsuarios } = useConsulta(listarUsuarios);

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
    { chave: "acao", cabecalho: "Ação", renderizar: (item) => ACOES_AUDITORIA.find((opcao) => opcao.valor === item.acao)?.rotulo ?? item.acao },
    { chave: "entidade", cabecalho: "Entidade", renderizar: (item) => ENTIDADES_AUDITORIA.find((opcao) => opcao.valor === item.entidade)?.rotulo ?? item.entidade },
    {
      chave: "descricao", cabecalho: "Descrição e alterações", renderizar: (item) => (
        <div className="grid gap-1">
          <span>{item.descricao ?? "—"}</span>
          {item.alteracoes && Object.keys(item.alteracoes).length > 0 && (
            <details>
              <summary className="cursor-pointer text-secundaria">Ver alterações</summary>
              <div className="grid gap-1 pt-2">
                {Object.entries(item.alteracoes).map(([campo, alteracao]) => (
                  <p key={campo} className="break-words">
                    <strong>{campo}:</strong> {alteracao.sensivel
                      ? "dado sensível alterado"
                      : `${JSON.stringify(alteracao.de ?? null)} → ${JSON.stringify(alteracao.para ?? null)}`}
                  </p>
                ))}
              </div>
            </details>
          )}
        </div>
      ),
    },
  ];

  return (
    <section className="grid gap-4">
      <h1 className="text-titulo-pagina">Auditoria</h1>
      <form onSubmit={filtrar} className="flex flex-wrap items-end gap-3">
        <Select label="Usuário" name="usuarioId" placeholder="Todos" opcoes={(usuarios ?? []).map((usuario) => ({ valor: usuario.id, rotulo: usuario.nome }))} />
        <Select label="Entidade" name="entidade" placeholder="Todas" opcoes={ENTIDADES_AUDITORIA} />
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
