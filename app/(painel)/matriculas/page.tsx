"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { formatarData } from "@/lib/datas";
import {
  atualizarStatusMatricula,
  criarMatricula,
  listarAlunosAtivosParaMatricula,
  listarMatriculas,
  listarOficinasAtivasParaMatricula,
} from "@/services/matriculas";
import type {
  Matricula,
  OpcaoAlunoMatricula,
  OpcaoOficinaMatricula,
  StatusMatricula,
} from "@/types/matricula";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Paginacao } from "@/components/ui/Paginacao";
import { Select } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";

const ITENS_POR_PAGINA = 10;

const OPCOES_STATUS = [
  { valor: "ATIVA", rotulo: "Ativa" },
  { valor: "PAUSADA", rotulo: "Pausada" },
  { valor: "ENCERRADA", rotulo: "Encerrada" },
];

function varianteStatus(status: StatusMatricula) {
  if (status === "ATIVA") return "sucesso" as const;
  if (status === "PAUSADA") return "aviso" as const;
  return "perigo" as const;
}

function rotuloStatus(status: StatusMatricula) {
  if (status === "ATIVA") return "Ativa";
  if (status === "PAUSADA") return "Pausada";
  return "Encerrada";
}

export default function MatriculasPage() {
  const [matriculas, setMatriculas] = useState<Matricula[]>([]);
  const [totalItens, setTotalItens] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [paginaAtual, setPaginaAtual] = useState(1);

  const [filtroOficinaId, setFiltroOficinaId] = useState("");
  const [filtroStatus, setFiltroStatus] = useState<StatusMatricula | "">("");

  const [alunos, setAlunos] = useState<OpcaoAlunoMatricula[]>([]);
  const [oficinas, setOficinas] = useState<OpcaoOficinaMatricula[]>([]);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [recarregarChave, setRecarregarChave] = useState(0);

  // Modal de nova matrícula
  const [modalNovaAberto, setModalNovaAberto] = useState(false);
  const [criancaIdSelecionada, setCriancaIdSelecionada] = useState("");
  const [oficinaIdSelecionada, setOficinaIdSelecionada] = useState("");
  const [salvandoNova, setSalvandoNova] = useState(false);
  const [erroNova, setErroNova] = useState("");

  // Modal de confirmação de encerramento e alteração de status
  const [matriculaParaEncerrar, setMatriculaParaEncerrar] =
    useState<Matricula | null>(null);
  const [alterandoStatusId, setAlterandoStatusId] = useState<string | null>(
    null,
  );
  const [erroAcao, setErroAcao] = useState("");

  useEffect(() => {
    let ativo = true;

    Promise.all([
      listarAlunosAtivosParaMatricula(),
      listarOficinasAtivasParaMatricula(),
    ])
      .then(([listaAlunos, listaOficinas]) => {
        if (!ativo) return;
        setAlunos(listaAlunos);
        setOficinas(listaOficinas);
      })
      .catch(() => {
        // Erros específicos serão exibidos caso o usuário abra o cadastro sem opções
      });

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    let ativo = true;

    listarMatriculas({
      oficinaId: filtroOficinaId || undefined,
      status: filtroStatus || undefined,
      page: paginaAtual,
      limit: ITENS_POR_PAGINA,
    })
      .then((resposta) => {
        if (!ativo) return;
        setMatriculas(resposta.data);
        setTotalItens(resposta.total);
        setTotalPaginas(resposta.totalPages);
        setErro("");
      })
      .catch((err: unknown) => {
        if (!ativo) return;
        const mensagem =
          err instanceof Error
            ? err.message
            : "Não foi possível carregar as matrículas.";
        setErro(mensagem);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [filtroOficinaId, filtroStatus, paginaAtual, recarregarChave]);

  function abrirModalNova() {
    setCriancaIdSelecionada("");
    setOficinaIdSelecionada("");
    setErroNova("");
    setModalNovaAberto(true);
  }

  async function handleCriarMatricula(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!criancaIdSelecionada || !oficinaIdSelecionada) {
      setErroNova("Selecione o aluno e a oficina.");
      return;
    }

    setSalvandoNova(true);
    setErroNova("");

    try {
      await criarMatricula({
        criancaId: criancaIdSelecionada,
        oficinaId: oficinaIdSelecionada,
      });
      setModalNovaAberto(false);
      setCarregando(true);
      setPaginaAtual(1);
      setRecarregarChave((prev) => prev + 1);
    } catch (err: unknown) {
      setErroNova(
        err instanceof Error
          ? err.message
          : "Não foi possível realizar a matrícula.",
      );
    } finally {
      setSalvandoNova(false);
    }
  }

  async function handleMudarStatus(
    matricula: Matricula,
    novoStatus: StatusMatricula,
  ) {
    setAlterandoStatusId(matricula.id);
    setErroAcao("");

    try {
      await atualizarStatusMatricula(matricula.id, { status: novoStatus });
      setMatriculaParaEncerrar(null);
      setCarregando(true);
      setRecarregarChave((prev) => prev + 1);
    } catch (err: unknown) {
      setErroAcao(
        err instanceof Error
          ? err.message
          : "Não foi possível atualizar o status da matrícula.",
      );
    } finally {
      setAlterandoStatusId(null);
    }
  }

  const opcoesOficinas = oficinas.map((oficina) => ({
    valor: oficina.id,
    rotulo: oficina.nome,
  }));

  const opcoesAlunos = alunos.map((aluno) => ({
    valor: aluno.id,
    rotulo: aluno.nome,
  }));

  const colunas: ColunaTabela<Matricula>[] = [
    {
      chave: "aluno",
      cabecalho: "Aluno",
      renderizar: (matricula) => (
        <Link
          href={`/alunos/${matricula.crianca.id}`}
          className="font-bold text-secundaria hover:underline"
        >
          {matricula.crianca.nome}
        </Link>
      ),
    },
    {
      chave: "oficina",
      cabecalho: "Oficina",
      renderizar: (matricula) => matricula.oficina.nome,
    },
    {
      chave: "status",
      cabecalho: "Status",
      renderizar: (matricula) => (
        <Badge variante={varianteStatus(matricula.status)}>
          {rotuloStatus(matricula.status)}
        </Badge>
      ),
    },
    {
      chave: "inicio",
      cabecalho: "Data de início",
      renderizar: (matricula) => formatarData(matricula.inicioEm),
    },
    {
      chave: "acoes",
      cabecalho: "Ações",
      renderizar: (matricula) => {
        const emProcessamento = alterandoStatusId === matricula.id;
        return (
          <div className="flex flex-wrap items-center gap-2">
            {matricula.status === "ATIVA" && (
              <>
                <Botao
                  variante="contorno"
                  tamanho="pequeno"
                  disabled={emProcessamento}
                  onClick={() => handleMudarStatus(matricula, "PAUSADA")}
                >
                  Pausar
                </Botao>
                <Botao
                  variante="perigo"
                  tamanho="pequeno"
                  disabled={emProcessamento}
                  onClick={() => {
                    setErroAcao("");
                    setMatriculaParaEncerrar(matricula);
                  }}
                >
                  Encerrar
                </Botao>
              </>
            )}

            {matricula.status === "PAUSADA" && (
              <>
                <Botao
                  variante="primario"
                  tamanho="pequeno"
                  disabled={emProcessamento}
                  onClick={() => handleMudarStatus(matricula, "ATIVA")}
                >
                  Reativar
                </Botao>
                <Botao
                  variante="perigo"
                  tamanho="pequeno"
                  disabled={emProcessamento}
                  onClick={() => {
                    setErroAcao("");
                    setMatriculaParaEncerrar(matricula);
                  }}
                >
                  Encerrar
                </Botao>
              </>
            )}

            {matricula.status === "ENCERRADA" && (
              <Botao
                variante="contorno"
                tamanho="pequeno"
                disabled={emProcessamento}
                onClick={() => handleMudarStatus(matricula, "ATIVA")}
              >
                Reativar
              </Botao>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-titulo-pagina text-texto">Matrículas</h1>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            Gerencie o vínculo dos alunos nas oficinas da Casa.
          </p>
        </div>

        <Botao onClick={abrirModalNova}>Nova matrícula</Botao>
      </div>

      {/* Filtros */}
      <Cartao>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Select
            label="Oficina"
            placeholder="Todas as oficinas"
            opcoes={opcoesOficinas}
            value={filtroOficinaId}
            onChange={(e) => {
              setCarregando(true);
              setPaginaAtual(1);
              setFiltroOficinaId(e.target.value);
            }}
          />
          <Select
            label="Status"
            placeholder="Todos os status"
            opcoes={OPCOES_STATUS}
            value={filtroStatus}
            onChange={(e) => {
              setCarregando(true);
              setPaginaAtual(1);
              setFiltroStatus(e.target.value as StatusMatricula | "");
            }}
          />
        </div>
      </Cartao>

      {erroAcao && <MensagemErro mensagem={erroAcao} />}

      {/* Listagem */}
      {carregando ? (
        <Carregando mensagem="Carregando matrículas..." />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : matriculas.length === 0 ? (
        <EstadoVazio mensagem="Nenhuma matrícula encontrada com os filtros selecionados." />
      ) : (
        <Cartao>
          <Tabela
            colunas={colunas}
            dados={matriculas}
            extrairChave={(item) => item.id}
          />
          <Paginacao
            paginaAtual={paginaAtual}
            totalPaginas={totalPaginas}
            totalItens={totalItens}
            itensPorPagina={ITENS_POR_PAGINA}
            nomeItens="matrículas"
            aoMudarPagina={(novaPagina) => {
              setCarregando(true);
              setPaginaAtual(novaPagina);
            }}
          />
        </Cartao>
      )}

      {/* Modal: Nova matrícula */}
      <Modal
        aberto={modalNovaAberto}
        aoFechar={() => setModalNovaAberto(false)}
        titulo="Nova matrícula"
      >
        <form onSubmit={handleCriarMatricula} className="space-y-4">
          {erroNova && <MensagemErro mensagem={erroNova} />}

          <Select
            label="Aluno"
            placeholder="Selecione um aluno"
            opcoes={opcoesAlunos}
            value={criancaIdSelecionada}
            onChange={(e) => setCriancaIdSelecionada(e.target.value)}
            required
          />

          <Select
            label="Oficina"
            placeholder="Selecione uma oficina"
            opcoes={opcoesOficinas}
            value={oficinaIdSelecionada}
            onChange={(e) => setOficinaIdSelecionada(e.target.value)}
            required
          />

          <div className="flex justify-end gap-3 pt-2">
            <Botao
              variante="contorno"
              onClick={() => setModalNovaAberto(false)}
              disabled={salvandoNova}
            >
              Cancelar
            </Botao>
            <Botao type="submit" disabled={salvandoNova}>
              {salvandoNova ? "Matriculando..." : "Confirmar matrícula"}
            </Botao>
          </div>
        </form>
      </Modal>

      {/* Modal: Confirmação ao encerrar */}
      <Modal
        aberto={Boolean(matriculaParaEncerrar)}
        aoFechar={() => setMatriculaParaEncerrar(null)}
        titulo="Encerrar matrícula"
      >
        {matriculaParaEncerrar && (
          <div className="space-y-4">
            {erroAcao && <MensagemErro mensagem={erroAcao} />}

            <p className="text-corpo text-texto">
              Deseja realmente encerrar a matrícula de{" "}
              <strong>{matriculaParaEncerrar.crianca.nome}</strong> na oficina{" "}
              <strong>{matriculaParaEncerrar.oficina.nome}</strong>?
            </p>
            <p className="text-corpo-sm text-texto-secundario">
              A data de encerramento será registrada hoje e o histórico do aluno
              será preservado.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <Botao
                variante="contorno"
                onClick={() => setMatriculaParaEncerrar(null)}
                disabled={alterandoStatusId === matriculaParaEncerrar.id}
              >
                Voltar
              </Botao>
              <Botao
                variante="perigo"
                disabled={alterandoStatusId === matriculaParaEncerrar.id}
                onClick={() =>
                  handleMudarStatus(matriculaParaEncerrar, "ENCERRADA")
                }
              >
                {alterandoStatusId === matriculaParaEncerrar.id
                  ? "Encerrando..."
                  : "Confirmar encerramento"}
              </Botao>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
