"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select, type OpcaoSelect } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import { useSessao } from "@/contexts/SessaoContext";
import { useConsulta } from "@/hooks/useConsulta";
import { buscarParametros } from "@/services/parametros";
import {
  atualizarOficina,
  criarOficina,
  desativarOficina,
  listarOficinas,
} from "@/services/oficinas";
import type { Oficina } from "@/types/oficina";

const OPCOES_SITUACAO: OpcaoSelect[] = [
  { valor: "TODAS", rotulo: "Todas" },
  { valor: "ATIVAS", rotulo: "Ativas" },
  { valor: "INATIVAS", rotulo: "Inativas" },
];

export default function OficinasPage() {
  const { usuario } = useSessao();
  const podeGerenciar = usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";
  // As categorias vêm das parametrizações, que só a gestão consulta.
  const buscarCategorias = useCallback(
    () => (podeGerenciar ? buscarParametros().then((p) => p.categoriasOficina) : Promise.resolve([] as string[])),
    [podeGerenciar],
  );
  const { dados: categorias } = useConsulta(buscarCategorias);

  const [oficinas, setOficinas] = useState<Oficina[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [busca, setBusca] = useState("");
  const [filtroSituacao, setFiltroSituacao] = useState("ATIVAS");

  const [modalFormularioAberto, setModalFormularioAberto] = useState(false);
  const [oficinaEmEdicao, setOficinaEmEdicao] = useState<Oficina | null>(null);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [local, setLocal] = useState("");
  const [categoria, setCategoria] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erroFormulario, setErroFormulario] = useState("");

  const [oficinaParaDesativar, setOficinaParaDesativar] = useState<Oficina | null>(null);
  const [desativando, setDesativando] = useState(false);
  const [erroDesativar, setErroDesativar] = useState("");

  function recarregar() {
    setCarregando(true);
    setErro("");
    listarOficinas()
      .then(setOficinas)
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false));
  }

  useEffect(() => {
    listarOficinas()
      .then(setOficinas)
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  function abrirCriacao() {
    setOficinaEmEdicao(null);
    setNome("");
    setDescricao("");
    setLocal("");
    setCategoria("");
    setErroFormulario("");
    setModalFormularioAberto(true);
  }

  function abrirEdicao(oficina: Oficina) {
    setOficinaEmEdicao(oficina);
    setNome(oficina.nome);
    setDescricao(oficina.descricao ?? "");
    setLocal(oficina.local ?? "");
    setCategoria(oficina.categoria ?? "");
    setErroFormulario("");
    setModalFormularioAberto(true);
  }

  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    setSalvando(true);
    setErroFormulario("");

    const payload = {
      nome: nome.trim(),
      descricao: descricao.trim() || undefined,
      local: local.trim() || undefined,
      categoria: categoria || undefined,
    };

    try {
      if (oficinaEmEdicao) {
        await atualizarOficina(oficinaEmEdicao.id, {
          nome: payload.nome,
          descricao: descricao.trim() || null,
          local: local.trim() || null,
          categoria: categoria || null,
        });
      } else {
        await criarOficina(payload);
      }
      setModalFormularioAberto(false);
      recarregar();
    } catch (e) {
      setErroFormulario(e instanceof Error ? e.message : "Não foi possível salvar a oficina.");
    } finally {
      setSalvando(false);
    }
  }

  async function confirmarDesativacao() {
    if (!oficinaParaDesativar) return;
    setDesativando(true);
    setErroDesativar("");

    try {
      await desativarOficina(oficinaParaDesativar.id);
      setOficinaParaDesativar(null);
      recarregar();
    } catch (e) {
      setErroDesativar(e instanceof Error ? e.message : "Não foi possível desativar a oficina.");
    } finally {
      setDesativando(false);
    }
  }

  const oficinasFiltradas = oficinas.filter((oficina) => {
    const correspondeSituacao =
      filtroSituacao === "TODAS" ||
      (filtroSituacao === "ATIVAS" && oficina.ativa) ||
      (filtroSituacao === "INATIVAS" && !oficina.ativa);

    const termo = busca.trim().toLowerCase();
    const correspondeBusca =
      !termo ||
      oficina.nome.toLowerCase().includes(termo) ||
      (oficina.local ?? "").toLowerCase().includes(termo);

    return correspondeSituacao && correspondeBusca;
  });

  const colunas: ColunaTabela<Oficina>[] = [
    {
      chave: "nome",
      cabecalho: "Nome",
      renderizar: (oficina) => (
        <Link
          href={`/oficinas/${oficina.id}`}
          className="font-medium text-primaria hover:underline"
        >
          {oficina.nome}
        </Link>
      ),
    },
    {
      chave: "categoria",
      cabecalho: "Categoria",
      renderizar: (oficina) => oficina.categoria || "—",
    },
    {
      chave: "local",
      cabecalho: "Local",
      renderizar: (oficina) => oficina.local || "—",
    },
    {
      chave: "situacao",
      cabecalho: "Situação",
      renderizar: (oficina) => (
        <Badge variante={oficina.ativa ? "sucesso" : "neutro"}>
          {oficina.ativa ? "Ativa" : "Inativa"}
        </Badge>
      ),
    },
    ...(podeGerenciar
      ? [
          {
            chave: "acoes",
            cabecalho: "Ações",
            renderizar: (oficina: Oficina) => (
              <div className="flex flex-wrap gap-2">
                <Botao
                  variante="contorno"
                  tamanho="pequeno"
                  onClick={() => abrirEdicao(oficina)}
                >
                  Editar
                </Botao>
                {oficina.ativa && (
                  <Botao
                    variante="perigo"
                    tamanho="pequeno"
                    onClick={() => {
                      setErroDesativar("");
                      setOficinaParaDesativar(oficina);
                    }}
                  >
                    Desativar
                  </Botao>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-titulo-pagina font-semibold text-texto">Oficinas</h1>
          <p className="text-corpo text-texto-secundario">
            Cadastre oficinas, acompanhe os locais e gerencie a situação das atividades.
          </p>
        </div>

        {podeGerenciar && (
          <Botao onClick={abrirCriacao}>Nova oficina</Botao>
        )}
      </div>

      <Cartao>
        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            label="Buscar oficina"
            name="busca"
            placeholder="Nome ou local"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <Select
            label="Situação"
            name="situacao"
            value={filtroSituacao}
            onChange={(e) => setFiltroSituacao(e.target.value)}
            opcoes={OPCOES_SITUACAO}
          />
        </div>

        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} />
        ) : oficinasFiltradas.length === 0 ? (
          <EstadoVazio mensagem="Nenhuma oficina encontrada. Ajuste os filtros ou cadastre uma nova oficina." />
        ) : (
          <Tabela
            colunas={colunas}
            dados={oficinasFiltradas}
            extrairChave={(oficina) => oficina.id}
          />
        )}
      </Cartao>

      <Modal
        aberto={modalFormularioAberto}
        aoFechar={() => setModalFormularioAberto(false)}
        titulo={oficinaEmEdicao ? "Editar oficina" : "Nova oficina"}
      >
        <form onSubmit={salvar} className="space-y-4">
          {erroFormulario && <MensagemErro mensagem={erroFormulario} />}

          <Input
            label="Nome"
            name="nome"
            placeholder="Ex.: Artes e criação"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />

          <Select
            label="Categoria"
            name="categoria"
            placeholder="Sem categoria"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            opcoes={[...new Set([...(categorias ?? []), ...(categoria ? [categoria] : [])])].map((c) => ({
              valor: c,
              rotulo: c,
            }))}
          />

          <Input
            label="Local"
            name="local"
            placeholder="Ex.: Sala multiuso · 2º andar"
            value={local}
            onChange={(e) => setLocal(e.target.value)}
          />

          <div className="space-y-1">
            <label
              htmlFor="descricao-oficina"
              className="block text-corpo-sm font-medium text-texto"
            >
              Descrição
            </label>
            <textarea
              id="descricao-oficina"
              name="descricao"
              rows={3}
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Objetivos e detalhes da oficina"
              className="w-full rounded-input border border-divisor bg-superficie px-3 py-2 text-corpo text-texto outline-none focus:border-primaria"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Botao
              type="button"
              variante="contorno"
              onClick={() => setModalFormularioAberto(false)}
              disabled={salvando}
            >
              Cancelar
            </Botao>
            <Botao type="submit" disabled={salvando}>
              {salvando ? "Salvando..." : "Salvar oficina"}
            </Botao>
          </div>
        </form>
      </Modal>

      <Modal
        aberto={Boolean(oficinaParaDesativar)}
        aoFechar={() => setOficinaParaDesativar(null)}
        titulo="Desativar oficina"
      >
        <div className="space-y-4">
          {erroDesativar && <MensagemErro mensagem={erroDesativar} />}

          <p className="text-corpo text-texto">
            Tem certeza que deseja desativar a oficina{" "}
            <strong>{oficinaParaDesativar?.nome}</strong>?
          </p>

          <div className="flex justify-end gap-2 pt-2">
            <Botao
              type="button"
              variante="contorno"
              onClick={() => setOficinaParaDesativar(null)}
              disabled={desativando}
            >
              Cancelar
            </Botao>
            <Botao
              type="button"
              variante="perigo"
              onClick={confirmarDesativacao}
              disabled={desativando}
            >
              {desativando ? "Desativando..." : "Confirmar desativação"}
            </Botao>
          </div>
        </div>
      </Modal>
    </div>
  );
}
