"use client";

import { useState, type FormEvent } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { useFiltroDaUrl } from "@/hooks/useFiltroDaUrl";
import { useSessao } from "@/contexts/SessaoContext";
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
  // A própria conta não pode ser desativada nem perder o perfil de administrador.
  const { usuario: logado } = useSessao();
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
  const [paraDesativar, setParaDesativar] = useState<Usuario | null>(null);
  const [falhaDesativar, setFalhaDesativar] = useState("");
  const editandoPropria = Boolean(editando && logado && editando.id === logado.id);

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
    if (editandoPropria) delete body.role;
    else if (editando) body.ativo = form.has("ativo");
    else {
      body.senha = String(form.get("senha") ?? "");
      body.confirmarSenha = String(form.get("confirmarSenha") ?? "");
      // Mesma regra da API, avisada antes de enviar.
      if (body.senha !== body.confirmarSenha) {
        setFalha("A senha e a confirmação de senha devem ser iguais.");
        return;
      }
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

  function pedirDesativacao(usuario: Usuario) {
    setFalhaDesativar("");
    setParaDesativar(usuario);
  }

  async function confirmarDesativacao() {
    if (!paraDesativar) return;
    setOcupado(true);
    setFalhaDesativar("");
    try {
      await desativarUsuario(paraDesativar.id);
      setParaDesativar(null);
      recarregar();
    } catch (falhaRecebida) {
      setFalhaDesativar(falhaRecebida instanceof Error ? falhaRecebida.message : "Erro ao desativar usuário.");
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
          {usuario.ativo && usuario.id !== logado?.id && (
            <Botao variante="perigo" tamanho="pequeno" disabled={ocupado} onClick={() => pedirDesativacao(usuario)}>Desativar</Botao>
          )}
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
          {editandoPropria ? (
            <p className="text-corpo-sm text-texto-secundario">
              Esta é a sua conta: o perfil de administrador e a situação não podem ser alterados por você mesmo.
            </p>
          ) : (
            <Select label="Perfil" name="role" defaultValue={editando?.role ?? "PROFESSOR"} opcoes={Object.entries(NOMES_PERFIL).map(([valor, rotulo]) => ({ valor, rotulo }))} />
          )}
          {editandoPropria ? null : editando ? (
            <label className="flex items-center gap-2 text-corpo text-texto">
              <input name="ativo" type="checkbox" defaultChecked={editando.ativo} /> Ativo
            </label>
          ) : (
            <>
              <Input label="Senha" name="senha" type="password" minLength={8} maxLength={72} autoComplete="new-password" required />
              <Input label="Confirmar senha" name="confirmarSenha" type="password" minLength={8} maxLength={72} autoComplete="new-password" required />
            </>
          )}
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setAberto(false)}>Cancelar</Botao>
            <Botao type="submit" disabled={ocupado}>{ocupado ? "Salvando..." : "Salvar"}</Botao>
          </div>
        </form>
      </Modal>
      <Modal aberto={Boolean(paraDesativar)} aoFechar={() => setParaDesativar(null)} titulo="Desativar usuário">
        <div className="space-y-4">
          {falhaDesativar && <MensagemErro mensagem={falhaDesativar} />}
          <p className="text-corpo text-texto">
            Tem certeza que deseja desativar <strong>{paraDesativar?.nome}</strong>? A pessoa perde o acesso ao sistema na hora.
            Para devolver o acesso, abra Editar e marque Ativo.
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
