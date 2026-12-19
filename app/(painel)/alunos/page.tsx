"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSessao } from "@/contexts/SessaoContext";
import { useFiltroDaUrl } from "@/hooks/useFiltroDaUrl";
import { useConsulta } from "@/hooks/useConsulta";
import { listarAlunos } from "@/services/alunos";
import { listarTurmas } from "@/services/turmas";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Paginacao } from "@/components/ui/Paginacao";
import { Select } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import type { AlunoResumo } from "@/types/aluno";

const ITENS_POR_PAGINA = 10;

const SEM_TURMA = "sem-turma";

export default function PaginaAlunos() {
  const router = useRouter();
  const { usuario } = useSessao();
  const podeGerenciar =
    usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";

  // Filtros
  const [busca, setBusca] = useState("");
  // "sem-turma" chega do painel (cartão "Crianças sem turma").
  const [turmaId, setTurmaId] = useFiltroDaUrl<string>("turma", "");
  const [ativo, setAtivo] = useState("true");
  const [bairro, setBairro] = useState("");
  const [bolsaFamilia, setBolsaFamilia] = useState("");
  const [deficiencia, setDeficiencia] = useState("");
  const [pagina, setPagina] = useState(1);

  const { dados: turmas } = useConsulta("turmas", listarTurmas);

  const consulta = {
    q: busca.trim() || undefined,
    turmaId: turmaId && turmaId !== SEM_TURMA ? turmaId : undefined,
    semTurma: turmaId === SEM_TURMA ? "true" : undefined,
    ativo: ativo || undefined,
    // Regra LGPD: professor nunca envia filtros socioeconômicos (evita 403)
    bairro: podeGerenciar ? bairro.trim() || undefined : undefined,
    recebeBolsaFamilia: podeGerenciar ? bolsaFamilia || undefined : undefined,
    possuiDeficiencia: podeGerenciar ? deficiencia || undefined : undefined,
    page: pagina,
    limit: ITENS_POR_PAGINA,
  };
  const { dados: resultado, erro, carregando } = useConsulta(["alunos", consulta], () =>
    listarAlunos(consulta),
  );

  const opcoesTurmas = [
    { valor: SEM_TURMA, rotulo: "Sem turma" },
    ...(turmas ?? []).filter((t) => t.ativa).map((t) => ({ valor: t.id, rotulo: t.nome })),
  ];

  function limparFiltros() {
    setBusca("");
    setTurmaId("");
    setAtivo("true");
    setBairro("");
    setBolsaFamilia("");
    setDeficiencia("");
    setPagina(1);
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
            {aluno.nome}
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
          <Botao onClick={() => router.push("/alunos/novo")}>+ Novo aluno</Botao>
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

    </div>
  );
}