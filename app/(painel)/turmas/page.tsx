"use client";

/** Gerencia a listagem, cadastro, edição e desativação de turmas. */
import { useState, type FormEvent } from "react";
import { useConsulta24 } from "@/hooks/useConsulta24";
import { listar, salvar, desativar } from "@/services/turmas";
import type { Turma } from "@/types/turma";
export default function Pagina() {
    // Consulta os dados e acompanha os estados de carregamento e erro.
    const { dados, erro, carregando, recarregar } = useConsulta24(listar);
    // Controla o registro selecionado e a abertura do formulário.
    const [editando, setEditando] = useState<Turma | null>(null);
    const [aberto, setAberto] = useState(false);
    const [falha, setFalha] = useState("");
    const [ocupado, setOcupado] = useState(false);
    // Prepara e envia os dados; trata o resultado e os erros da operação.
    async function enviar(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const body: Record<string, unknown> = {};
        body.nome = String(form.get("nome") ?? "");
        if (editando)
            body.ativa = form.has("ativa");
        setOcupado(true);
        setFalha("");
        try {
            await salvar(editando?.id ?? null, body);
            setAberto(false);
            recarregar();
        }
        catch (e) {
            setFalha((e as Error).message);
        }
        finally {
            setOcupado(false);
        }
    }
    // Solicita confirmação antes de desativar o registro e atualiza a lista.
    async function remover(id: string) {
        if (!confirm("Tem certeza?"))
            return;
        setOcupado(true);
        setFalha("");
        try {
            await desativar(id);
            recarregar();
        }
        catch (e) {
            setFalha((e as Error).message);
        }
        finally {
            setOcupado(false);
        }
    }
    return <section className="grid gap-4">
      <h1 className="text-titulo-pagina">Turmas</h1>
      <button onClick={() => {
        setEditando(null);
        setAberto(true);
    }}>Cadastrar</button>
      {falha && <p role="alert">
        {falha}
      </p>}
      {aberto && <form
          key={editando?.id ?? "novo"}
          onSubmit={enviar}
          className="bg-superficie p-4 grid gap-3 rounded-cartao"
        >
        <label>nome<input
            className="border border-divisor p-2 block"
            name="nome"
            type="text"
            defaultValue={editando?.nome ?? ""}
            required
          /></label>
        {editando && <label>ativa<input
            name="ativa"
            type="checkbox"
            defaultChecked={editando.ativa}
          /></label>}
        <button disabled={ocupado}>Salvar</button>
        <button
            type="button"
            onClick={() => setAberto(false)}
          >Cancelar</button>
      </form>}
      {carregando ? <p>Carregando...</p> : erro ? <p role="alert">
        {erro}
      </p> : !dados?.length ? <p>Nenhum registro.</p> : <div className="overflow-x-auto">
        <table className="w-full bg-superficie">
          <thead>
            <tr>
              <th>nome</th>
              <th>ativa</th>
              <th>_count</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {dados.map(item => <tr key={item.id}>
              <td>
                {item.nome}
              </td>
              <td>
                {item.ativa ? "Ativo" : "Inativo"}
              </td>
              <td>
                {item._count.criancas}
              </td>
              <td><button onClick={() => {
        setEditando(item);
        setAberto(true);
    }}>Editar</button> <button
                    disabled={ocupado}
                    onClick={() => void remover(item.id)}
                  >Desativar</button></td>
            </tr>)}
          </tbody>
        </table>
      </div>}
    </section>;
}
