"use client";

import { useState, type FormEvent } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { useFiltroDaUrl } from "@/hooks/useFiltroDaUrl";
import { listarUsuarios, salvarUsuario, desativarUsuario } from "@/services/usuarios";
import { formatarDataHora } from "@/lib/datas";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Carregando } from "@/components/ui/Carregando";
import type { Usuario, Perfil } from "@/types/usuario";

const NOMES_PERFIL: Record<Perfil, string> = {
  ADMIN: "Administrador",
  COORDENADOR: "Coordenação",
  PROFESSOR: "Professor",
};

export default function Usuarios() {
  const { dados, erro, carregando, recarregar } = useConsulta("usuarios", listarUsuarios);
  // Chegam do painel (ex.: ?perfil=PROFESSOR ou ?situacao=inativos).
  const [perfil, setPerfil] = useFiltroDaUrl<Perfil | "">("perfil", "", ["ADMIN", "COORDENADOR", "PROFESSOR"]);
  const [situacao, setSituacao] = useFiltroDaUrl<"" | "ativos" | "inativos">("situacao", "", ["ativos", "inativos"]);
  const filtrados = (dados ?? []).filter(
    (usuario) =>
      (!perfil || usuario.role === perfil) &&
      (!situacao || usuario.ativo === (situacao === "ativos")),
  );
  const [editando, setEditando] = useState<Usuario | null>(null);
  const [aberto, setAberto] = useState(false);
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);

  function abrir(usuario: Usuario | null) {
    setEditando(usuario);
    setFalha("");
    setAberto(true);
  }

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    const body: Record<string, unknown> = {
      nome: String(form.get("nome") ?? ""),
      email: String(form.get("email") ?? ""),
      telefone: String(form.get("telefone") ?? ""),
      role: String(form.get("role") ?? "PROFESSOR"),
    };
    if (editando) body.ativo = form.has("ativo");
    else {
      body.senha = String(form.get("senha") ?? "");
      body.confirmarSenha = String(form.get("confirmarSenha") ?? "");
    }
    setOcupado(true);
    setFalha("");
    try {
      await salvarUsuario(editando?.id ?? null, body);
      setAberto(false);
      recarregar();
    } catch (falhaRecebida) {
      setFalha(falhaRecebida instanceof Error ? falhaRecebida.message : "Erro ao salvar usuário.");
    } finally {
      setOcupado(false);
    }
  }

  async function remover(usuario: Usuario) {
    if (!window.confirm(`Desativar o usuário ${usuario.nome}?`)) return;
    setOcupado(true);
    setFalha("");
    try {
      await desativarUsuario(usuario.id);
      recarregar();
    } catch (falhaRecebida) {
      setFalha(falhaRecebida instanceof Error ? falhaRecebida.message : "Erro ao desativar usuário.");
    } finally {
      setOcupado(false);
    }
  }

  const colunas: ColunaTabela<Usuario>[] = [
    { chave: "nome", cabecalho: "Nome", renderizar: (usuario) => usuario.nome },
    { chave: "email", cabecalho: "E-mail", renderizar: (usuario) => usuario.email },
    { chave: "perfil", cabecalho: "Perfil", renderizar: (usuario) => NOMES_PERFIL[usuario.role] },
    {
      chave: "situacao", cabecalho: "Situação",
      renderizar: (usuario) => <Badge variante={usuario.ativo ? "sucesso" : "neutro"}>{usuario.ativo ? "Ativo" : "Inativo"}</Badge>,
    },
    { chave: "ultimoLogin", cabecalho: "Último login", renderizar: (usuario) => usuario.ultimoLoginEm ? formatarDataHora(usuario.ultimoLoginEm) : "Nunca entrou" },
    {
      chave: "acoes", cabecalho: "Ações", renderizar: (usuario) => (
        <div className="flex flex-wrap gap-2">
          <Botao variante="contorno" tamanho="pequeno" onClick={() => abrir(usuario)}>Editar</Botao>
          {usuario.ativo && <Botao variante="perigo" tamanho="pequeno" disabled={ocupado} onClick={() => void remover(usuario)}>Desativar</Botao>}
        </div>
      ),
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-titulo-pagina">Usuários</h1>
        <Botao onClick={() => abrir(null)}>Cadastrar usuário</Botao>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select
          label="Perfil"
          placeholder="Todos"
          value={perfil}
          onChange={(e) => setPerfil(e.target.value as Perfil | "")}
          opcoes={Object.entries(NOMES_PERFIL).map(([valor, rotulo]) => ({ valor, rotulo }))}
        />
        <Select
          label="Situação"
          placeholder="Todas"
          value={situacao}
          onChange={(e) => setSituacao(e.target.value as "" | "ativos" | "inativos")}
          opcoes={[
            { valor: "ativos", rotulo: "Ativos" },
            { valor: "inativos", rotulo: "Inativos" },
          ]}
        />
      </div>
      {falha && !aberto && <MensagemErro mensagem={falha} />}
      {carregando ? <Carregando /> : erro ? <MensagemErro mensagem={erro} /> : !dados?.length ? <p>Nenhum usuário cadastrado.</p> : !filtrados.length ? (
        <p>Nenhum usuário com esses filtros.</p>
      ) : (
        <Tabela colunas={colunas} dados={filtrados} extrairChave={(usuario) => usuario.id} />
      )}
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo={editando ? "Editar usuário" : "Cadastrar usuário"}>
        <form key={editando?.id ?? "novo"} onSubmit={enviar} className="grid max-h-[75vh] gap-3 overflow-y-auto">
          <Input label="Nome" name="nome" type="text" defaultValue={editando?.nome ?? ""} required />
          <Input label="E-mail" name="email" type="email" defaultValue={editando?.email ?? ""} required />
          <Input label="Telefone" name="telefone" type="tel" defaultValue={editando?.telefone ?? ""} />
          <Select label="Perfil" name="role" defaultValue={editando?.role ?? "PROFESSOR"} opcoes={Object.entries(NOMES_PERFIL).map(([valor, rotulo]) => ({ valor, rotulo }))} />
          {editando ? (
            <label className="flex items-center gap-2 text-corpo text-texto">
              <input name="ativo" type="checkbox" defaultChecked={editando.ativo} /> Ativo
            </label>
          ) : (
            <>
              <Input label="Senha" name="senha" type="password" minLength={8} required />
              <Input label="Confirmar senha" name="confirmarSenha" type="password" minLength={8} required />
            </>
          )}
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setAberto(false)}>Cancelar</Botao>
            <Botao type="submit" disabled={ocupado}>{ocupado ? "Salvando..." : "Salvar"}</Botao>
          </div>
        </form>
      </Modal>
    </section>
  );
}
