"use client";

import { useCallback, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSessao } from "@/contexts/SessaoContext";
import { useConsulta } from "@/hooks/useConsulta";
import { ErroApi } from "@/services/api";
import { criarAluno, listarAlunos } from "@/services/alunos";
import { listarTurmas } from "@/services/turmas";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Paginacao } from "@/components/ui/Paginacao";
import { Select } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import type { AlunoResumo } from "@/types/aluno";

const ITENS_POR_PAGINA = 10;

export default function PaginaAlunos() {
  const router = useRouter();
  const { usuario } = useSessao();
  const podeGerenciar =
    usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";

  // Filtros
  const [busca, setBusca] = useState("");
  const [turmaId, setTurmaId] = useState("");
  const [ativo, setAtivo] = useState("true");
  const [bairro, setBairro] = useState("");
  const [bolsaFamilia, setBolsaFamilia] = useState("");
  const [deficiencia, setDeficiencia] = useState("");
  const [pagina, setPagina] = useState(1);

  // Modal de cadastro simples
  const [modalAberto, setModalAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [dataNascimento, setDataNascimento] = useState("");
  const [nomeMae, setNomeMae] = useState("");
  const [bairroCadastro, setBairroCadastro] = useState("");
  const [cidade, setCidade] = useState("");
  const [turmaCadastro, setTurmaCadastro] = useState("");
  const [consentimentoLgpd, setConsentimentoLgpd] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroModal, setErroModal] = useState("");

  const { dados: turmas } = useConsulta(listarTurmas);

  const consultarAlunos = useCallback(
    () =>
      listarAlunos({
        q: busca.trim() || undefined,
        turmaId: turmaId || undefined,
        ativo: ativo || undefined,
        // Regra LGPD: professor nunca envia filtros socioeconômicos (evita 403)
        bairro: podeGerenciar ? bairro.trim() || undefined : undefined,
        recebeBolsaFamilia: podeGerenciar ? bolsaFamilia || undefined : undefined,
        possuiDeficiencia: podeGerenciar ? deficiencia || undefined : undefined,
        page: pagina,
        limit: ITENS_POR_PAGINA,
      }),
    [busca, turmaId, ativo, bairro, bolsaFamilia, deficiencia, pagina, podeGerenciar],
  );

  const {
    dados: resultado,
    erro,
    carregando,
    recarregar,
  } = useConsulta(consultarAlunos);

  const opcoesTurmas = (turmas ?? [])
    .filter((t) => t.ativa)
    .map((t) => ({ valor: t.id, rotulo: t.nome }));

  function limparFiltros() {
    setBusca("");
    setTurmaId("");
    setAtivo("true");
    setBairro("");
    setBolsaFamilia("");
    setDeficiencia("");
    setPagina(1);
  }

  function abrirModalCadastro() {
    setNome("");
    setDataNascimento("");
    setNomeMae("");
    setBairroCadastro("");
    setCidade("");
    setTurmaCadastro("");
    setConsentimentoLgpd(false);
    setErroModal("");
    setModalAberto(true);
  }

  async function aoSalvarCadastro(e: FormEvent) {
    e.preventDefault();
    setErroModal("");

    if (!consentimentoLgpd) {
      setErroModal(
        "É obrigatório confirmar o consentimento LGPD dos responsáveis legais.",
      );
      return;
    }

    setSalvando(true);
    try {
      const novo = await criarAluno({
        nome: nome.trim(),
        dataNascimento,
        nomeMae: nomeMae.trim(),
        bairro: bairroCadastro.trim(),
        cidade: cidade.trim(),
        turmaId: turmaCadastro || null,
        consentimentoLgpd: true,
      });
      setModalAberto(false);
      recarregar();
      if (novo?.id) {
        router.push(`/alunos/${novo.id}`);
      }
    } catch (falha: unknown) {
      if (falha instanceof ErroApi && falha.status === 409) {
        setErroModal(
          falha.message ||
            "Este aluno já está cadastrado (mesmo nome, data de nascimento e nome da mãe).",
        );
      } else {
        setErroModal(
          falha instanceof Error
            ? falha.message
            : "Não foi possível cadastrar o aluno.",
        );
      }
    } finally {
      setSalvando(false);
    }
  }

  const colunas: ColunaTabela<AlunoResumo>[] = [
    {
      chave: "nome",
      cabecalho: "Aluno",
      renderizar: (aluno) => (
        <div className="flex flex-col">
          <Link
            href={`/alunos/${aluno.id}`}
            className="font-bold text-secundaria hover:underline"
          >
            {aluno.nomeSocial ? `${aluno.nomeSocial} (${aluno.nome})` : aluno.nome}
          </Link>
          {podeGerenciar && aluno.bairro && (
            <span className="text-corpo-sm text-texto-secundario">
              Bairro: {aluno.bairro}
            </span>
          )}
        </div>
      ),
    },
    {
      chave: "idade",
      cabecalho: "Idade",
      renderizar: (aluno) => `${aluno.idade} anos`,
    },
    {
      chave: "serie",
      cabecalho: "Série",
      renderizar: (aluno) => aluno.serie || "—",
    },
    {
      chave: "turma",
      cabecalho: "Turma",
      renderizar: (aluno) => aluno.turma?.nome ?? "Sem turma",
    },
    {
      chave: "situacao",
      cabecalho: "Situação",
      renderizar: (aluno) => (
        <Badge variante={aluno.ativo ? "sucesso" : "neutro"}>
          {aluno.ativo ? "Ativo" : "Inativo"}
        </Badge>
      ),
    },
    {
      chave: "acoes",
      cabecalho: "Ficha",
      renderizar: (aluno) => (
        <Botao
          tamanho="pequeno"
          variante="contorno"
          onClick={() => router.push(`/alunos/${aluno.id}`)}
        >
          Ver ficha
        </Botao>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-titulo-pagina text-texto">Alunos</h1>
          <p className="text-corpo-sm text-texto-secundario">
            Consulta cadastral, turmas e acompanhamento individual dos alunos.
          </p>
        </div>
        {podeGerenciar && (
          <Botao onClick={abrirModalCadastro}>+ Novo aluno</Botao>
        )}
      </div>

      <Cartao titulo="Filtros">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            label="Buscar por nome"
            placeholder="Digite o nome do aluno..."
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              setPagina(1);
            }}
          />

          <Select
            label="Turma"
            placeholder="Todas as turmas"
            opcoes={opcoesTurmas}
            value={turmaId}
            onChange={(e) => {
              setTurmaId(e.target.value);
              setPagina(1);
            }}
          />

          <Select
            label="Situação"
            placeholder="Todas as situações"
            opcoes={[
              { valor: "true", rotulo: "Ativos" },
              { valor: "false", rotulo: "Inativos" },
            ]}
            value={ativo}
            onChange={(e) => {
              setAtivo(e.target.value);
              setPagina(1);
            }}
          />

          {podeGerenciar && (
            <>
              <Input
                label="Bairro"
                placeholder="Ex.: Centro"
                value={bairro}
                onChange={(e) => {
                  setBairro(e.target.value);
                  setPagina(1);
                }}
              />

              <Select
                label="Bolsa Família"
                placeholder="Todos"
                opcoes={[
                  { valor: "true", rotulo: "Recebe Bolsa Família" },
                  { valor: "false", rotulo: "Não recebe" },
                ]}
                value={bolsaFamilia}
                onChange={(e) => {
                  setBolsaFamilia(e.target.value);
                  setPagina(1);
                }}
              />

              <Select
                label="Deficiência"
                placeholder="Todos"
                opcoes={[
                  { valor: "true", rotulo: "Possui deficiência" },
                  { valor: "false", rotulo: "Não possui" },
                ]}
                value={deficiencia}
                onChange={(e) => {
                  setDeficiencia(e.target.value);
                  setPagina(1);
                }}
              />
            </>
          )}
        </div>

        <div className="mt-4 flex justify-end">
          <Botao variante="contorno" tamanho="pequeno" onClick={limparFiltros}>
            Limpar filtros
          </Botao>
        </div>
      </Cartao>

      <Cartao>
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} />
        ) : !resultado || resultado.data.length === 0 ? (
          <EstadoVazio mensagem="Nenhum aluno encontrado para os filtros informados." />
        ) : (
          <>
            <Tabela
              colunas={colunas}
              dados={resultado.data}
              extrairChave={(item) => item.id}
            />
            <Paginacao
              paginaAtual={resultado.meta.page}
              totalPaginas={resultado.meta.totalPages}
              totalItens={resultado.meta.total}
              itensPorPagina={resultado.meta.limit}
              nomeItens="alunos"
              aoMudarPagina={setPagina}
            />
          </>
        )}
      </Cartao>

      <Modal
        aberto={modalAberto}
        aoFechar={() => setModalAberto(false)}
        titulo="Cadastrar novo aluno"
      >
        <form onSubmit={aoSalvarCadastro} className="space-y-4">
          {erroModal && <MensagemErro mensagem={erroModal} />}

          <Input
            label="Nome completo *"
            required
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Data de nascimento *"
              type="date"
              required
              value={dataNascimento}
              onChange={(e) => setDataNascimento(e.target.value)}
            />
            <Select
              label="Turma (opcional)"
              placeholder="Sem turma definida"
              opcoes={opcoesTurmas}
              value={turmaCadastro}
              onChange={(e) => setTurmaCadastro(e.target.value)}
            />
          </div>

          <Input
            label="Nome da mãe *"
            required
            value={nomeMae}
            onChange={(e) => setNomeMae(e.target.value)}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Bairro *"
              required
              value={bairroCadastro}
              onChange={(e) => setBairroCadastro(e.target.value)}
            />
            <Input
              label="Cidade *"
              required
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
            />
          </div>

          <label className="flex items-start gap-2 rounded-input border border-divisor bg-fundo p-3 text-corpo-sm text-texto">
            <input
              type="checkbox"
              required
              checked={consentimentoLgpd}
              onChange={(e) => setConsentimentoLgpd(e.target.checked)}
              className="mt-1"
            />
            <span>
              Confirmo que os responsáveis legais assinaram o termo de
              consentimento LGPD para tratamento dos dados deste aluno. *
            </span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Botao
              variante="contorno"
              onClick={() => setModalAberto(false)}
              disabled={salvando}
            >
              Cancelar
            </Botao>
            <Botao type="submit" disabled={salvando}>
              {salvando ? "Salvando..." : "Cadastrar aluno"}
            </Botao>
          </div>
        </form>
      </Modal>
    </div>
  );
}