"use client";

import { useState, type FormEvent } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { listarTurmas, salvarTurma, desativarTurma } from "@/services/turmas";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Carregando } from "@/components/ui/Carregando";
import type { Turma } from "@/types/turma";

export default function Turmas() {
  const { dados, erro, carregando, recarregar } = useConsulta("turmas", listarTurmas);
  const [editando, setEditando] = useState<Turma | null>(null);
  const [aberto, setAberto] = useState(false);
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [paraDesativar, setParaDesativar] = useState<Turma | null>(null);
  const [falhaDesativar, setFalhaDesativar] = useState("");

  function abrir(turma: Turma | null) {
    setEditando(turma);
    setFalha("");
    setAberto(true);
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    const body: Record<string, unknown> = { nome: String(form.get("nome") ?? "") };
    if (editando) body.ativa = form.has("ativa");
    setOcupado(true);
    setFalha("");
    try {
      await salvarTurma(editando?.id ?? null, body);
      setAberto(false);
      recarregar();
    } catch (falhaRecebida) {
      setFalha(falhaRecebida instanceof Error ? falhaRecebida.message : "Erro ao salvar turma.");
    } finally {
      setOcupado(false);
    }
  }

  function pedirDesativacao(turma: Turma) {
    setFalhaDesativar("");
    setParaDesativar(turma);
  }

  async function confirmarDesativacao() {
    if (!paraDesativar) return;
    setOcupado(true);
    setFalhaDesativar("");
    try {
      await desativarTurma(paraDesativar.id);
      setParaDesativar(null);
      recarregar();
    } catch (falhaRecebida) {
      setFalhaDesativar(falhaRecebida instanceof Error ? falhaRecebida.message : "Erro ao desativar turma.");
    } finally {
      setOcupado(false);
    }
  }

  const colunas: ColunaTabela<Turma>[] = [
    { chave: "nome", cabecalho: "Nome", renderizar: (turma) => turma.nome },
    { chave: "situacao", cabecalho: "Situação", renderizar: (turma) => <Badge variante={turma.ativa ? "sucesso" : "neutro"}>{turma.ativa ? "Ativa" : "Inativa"}</Badge> },
    { chave: "criancas", cabecalho: "Crianças", renderizar: (turma) => turma._count.criancas },
    {
      chave: "acoes", cabecalho: "Ações", renderizar: (turma) => (
        <div className="flex flex-wrap gap-2">
          <Botao variante="contorno" tamanho="pequeno" onClick={() => abrir(turma)}>Editar</Botao>
          {turma.ativa && <Botao variante="perigo" tamanho="pequeno" disabled={ocupado} onClick={() => pedirDesativacao(turma)}>Desativar</Botao>}
        </div>
      ),
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-titulo-pagina">Turmas</h1>
        <Botao onClick={() => abrir(null)}>Cadastrar turma</Botao>
      </div>
      {falha && !aberto && <MensagemErro mensagem={falha} />}
      {carregando ? <Carregando /> : erro ? <MensagemErro mensagem={erro} /> : !dados?.length ? <p>Nenhuma turma cadastrada.</p> : (
        <Tabela colunas={colunas} dados={dados} extrairChave={(turma) => turma.id} />
      )}
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo={editando ? "Editar turma" : "Cadastrar turma"}>
        <form key={editando?.id ?? "novo"} onSubmit={enviar} className="grid gap-3">
          <Input label="Nome" name="nome" defaultValue={editando?.nome ?? ""} required />
          {editando && <label className="flex items-center gap-2"><input name="ativa" type="checkbox" defaultChecked={editando.ativa} /> Ativa</label>}
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setAberto(false)}>Cancelar</Botao>
            <Botao type="submit" disabled={ocupado}>{ocupado ? "Salvando..." : "Salvar"}</Botao>
          </div>
        </form>
      </Modal>
      <Modal aberto={Boolean(paraDesativar)} aoFechar={() => setParaDesativar(null)} titulo="Desativar turma">
        <div className="space-y-4">
          {falhaDesativar && <MensagemErro mensagem={falhaDesativar} />}
          <p className="text-corpo text-texto">
            Tem certeza que deseja desativar a turma <strong>{paraDesativar?.nome}</strong>? Ela deixa de aparecer para novos
            cadastros e transferências. Para voltar a usá-la, abra Editar e marque Ativa.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Botao type="button" variante="contorno" onClick={() => setParaDesativar(null)} disabled={ocupado}>Cancelar</Botao>
            <Botao type="button" variante="perigo" onClick={() => void confirmarDesativacao()} disabled={ocupado}>
              {ocupado ? "Desativando..." : "Confirmar desativação"}
            </Botao>
          </div>
        </div>
      </Modal>
    </section>
  );
}
