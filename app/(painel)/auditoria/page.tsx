"use client";

/** Exibe os registros de auditoria, filtros, paginação e alterações protegidas. */
import { useCallback, useState, type FormEvent } from "react";
import { useConsulta24 } from "@/hooks/useConsulta24";
import { listarAuditoria } from "@/services/auditoria";
export default function Auditoria() {
    const [filtros, setFiltros] = useState("");
    const [pagina, setPagina] = useState(1);
    const buscar = useCallback(() => listarAuditoria(`${filtros}&page=${pagina}&limit=20`), [
        filtros,
        pagina
    ]);
    // Consulta os dados e acompanha os estados de carregamento e erro.
    const { dados, erro, carregando } = useConsulta24(buscar);
    // Converte os campos do formulário em filtros e retorna à primeira página.
    function filtrar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const params = new URLSearchParams();
        new FormData(e.currentTarget).forEach((v, k) => {
            if (v)
                params.set(k, String(v));
        });
        setFiltros(params.toString());
        setPagina(1);
    }
    return <section className="grid gap-4">
      <h1 className="text-titulo-pagina">Auditoria</h1>
      <form
          onSubmit={filtrar}
          className="flex flex-wrap gap-3"
        >
        {[
        "usuarioId",
            "entidade",
            "acao",
            "de",
            "ate"
    ].map(n => <label key={n}>
          {n}
          <input
            className="block border border-divisor"
            name={n}
            type={n === "de" || n === "ate" ? "date" : "text"}
          />
        </label>)}
        <button>Filtrar</button>
      </form>
      {carregando ? <p>Carregando...</p> : erro ? <p role="alert">
        {erro}
      </p> : !dados?.data.length ? <p>Nenhum registro.</p> : <div className="overflow-x-auto">
        <table className="w-full bg-superficie">
          <thead>
            <tr>
              <th>Data e hora</th>
              <th>Usuário</th>
              <th>Ação</th>
              <th>Entidade</th>
              <th>Descrição</th>
            </tr>
          </thead>
          <tbody>
            {dados.data.map(i => <tr key={i.id}>
              <td>
                {new Date(i.createdAt).toLocaleString("pt-BR", { timeZone: "America/Fortaleza" })}
              </td>
              <td>
                {i.usuario?.nome ?? "Desconhecido"}
              </td>
              <td>
                {i.acao}
              </td>
              <td>
                {i.entidade}
              </td>
              <td>
                {i.descricao}
                <details>
                  <summary>Alterações</summary>
                  {Object.entries(i.alteracoes ?? {}).map(([campo, a]) => <p key={campo}>{campo}: {a.sensivel ? "dado sensível alterado" : `${JSON.stringify(a.de)} → ${JSON.stringify(a.para)}`}</p>)}
                </details>
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>}
      <div><button
            disabled={pagina <= 1}
            onClick={() => setPagina(p => p - 1)}
          >Anterior</button> Página {pagina} de {dados?.meta.totalPages ?? 1} <button
            disabled={!dados || pagina >= dados.meta.totalPages}
            onClick={() => setPagina(p => p + 1)}
          >Próxima</button></div>
    </section>;
}
