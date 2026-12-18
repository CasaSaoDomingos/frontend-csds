"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Check, X } from "lucide-react";
import { STATUS_JUSTIFICATIVA } from "@/constants/justificativas";
import { useConsulta } from "@/hooks/useConsulta";
import { formatarData } from "@/lib/datas";
import { avaliarJustificativa, listarJustificativas } from "@/services/justificativas";
import type { Justificativa, StatusJustificativa } from "@/types/justificativa";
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

const LIMITE = 10;

const OPCOES_STATUS = [
  { valor: "PENDENTE", rotulo: "Pendentes" },
  { valor: "APROVADA", rotulo: "Aprovadas" },
  { valor: "REJEITADA", rotulo: "Rejeitadas" },
];

export default function PaginaJustificativas() {
  const [status, setStatus] = useState<StatusJustificativa | "">("PENDENTE");
  const [de, setDe] = useState("");
  const [ate, setAte] = useState("");
  const [pagina, setPagina] = useState(1);
  const [avaliando, setAvaliando] = useState<string | null>(null);
  const [erroAvaliar, setErroAvaliar] = useState("");

  const buscar = useCallback(
    () => listarJustificativas({ status, de: de || undefined, ate: ate || undefined, pagina, limite: LIMITE }),
    [status, de, ate, pagina],
  );
  const { dados, erro, carregando, recarregar } = useConsulta(buscar);

  async function avaliar(item: Justificativa, decisao: "APROVADA" | "REJEITADA") {
    setAvaliando(item.id);
    setErroAvaliar("");
    try {
      await avaliarJustificativa(item.id, decisao);
      recarregar();
    } catch (falha) {
      setErroAvaliar(falha instanceof Error ? falha.message : "Não foi possível avaliar a justificativa.");
    } finally {
      setAvaliando(null);
    }
  }

  const colunas: ColunaTabela<Justificativa>[] = [
    {
      chave: "aluno",
      cabecalho: "Aluno",
      renderizar: (item) => (
        <Link href={`/alunos/${item.presenca.crianca.id}`} className="font-bold text-texto hover:underline">
          {item.presenca.crianca.nome}
        </Link>
      ),
    },
    {
      chave: "aula",
      cabecalho: "Aula",
      renderizar: (item) => (
        <span>
          {formatarData(item.presenca.sessao.data)} • {item.presenca.sessao.oficina.nome}
          <span className="block text-texto-secundario">{item.presenca.sessao.turma.nome}</span>
        </span>
      ),
    },
    {
      chave: "motivo",
      cabecalho: "Motivo",
      renderizar: (item) => (
        <span>
          {item.motivo}
          {item.registradaPor && (
            <span className="block text-texto-secundario">por {item.registradaPor.nome}</span>
          )}
        </span>
      ),
    },
    {
      chave: "situacao",
      cabecalho: "Situação",
      renderizar: (item) => (
        <span>
          <Badge variante={STATUS_JUSTIFICATIVA[item.status].variante}>
            {item.status === "PENDENTE" ? "Pendente" : item.status === "APROVADA" ? "Aprovada" : "Rejeitada"}
          </Badge>
          {item.avaliadaPor && item.avaliadaEm && (
            <span className="mt-1 block text-texto-secundario">
              {item.avaliadaPor.nome}, {formatarData(item.avaliadaEm)}
            </span>
          )}
        </span>
      ),
    },
    {
      chave: "acoes",
      cabecalho: "Avaliar",
      renderizar: (item) => (
        <div className="flex flex-wrap gap-2">
          {item.status !== "APROVADA" && (
            <Botao
              tamanho="pequeno"
              icone={<Check size={16} aria-hidden />}
              disabled={avaliando === item.id}
              onClick={() => avaliar(item, "APROVADA")}
            >
              Aprovar
            </Botao>
          )}
          {item.status !== "REJEITADA" && (
            <Botao
              variante="contorno"
              tamanho="pequeno"
              icone={<X size={16} aria-hidden />}
              disabled={avaliando === item.id}
              onClick={() => avaliar(item, "REJEITADA")}
            >
              Rejeitar
            </Botao>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-titulo-pagina text-texto">Justificativas de falta</h1>
        <p className="mt-1 text-corpo-sm text-texto-secundario">
          Faltas justificadas pelos professores na chamada. A falta aprovada conta como justificada.
        </p>
      </div>

      <Cartao>
        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Situação"
            placeholder="Todas"
            opcoes={OPCOES_STATUS}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as StatusJustificativa | "");
              setPagina(1);
            }}
          />
          <Input
            label="Aulas de"
            type="date"
            value={de}
            onChange={(e) => {
              setDe(e.target.value);
              setPagina(1);
            }}
          />
          <Input
            label="Até"
            type="date"
            value={ate}
            onChange={(e) => {
              setAte(e.target.value);
              setPagina(1);
            }}
          />
        </div>
      </Cartao>

      {erroAvaliar && <MensagemErro mensagem={erroAvaliar} />}

      {carregando && !dados ? (
        <Carregando />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : !dados || dados.data.length === 0 ? (
        <EstadoVazio mensagem="Nenhuma justificativa encontrada com esses filtros." />
      ) : (
        <Cartao>
          <Tabela colunas={colunas} dados={dados.data} extrairChave={(item) => item.id} />
          <div className="mt-4">
            <Paginacao
              paginaAtual={dados.meta.page}
              totalPaginas={Math.max(1, dados.meta.totalPages)}
              totalItens={dados.meta.total}
              itensPorPagina={LIMITE}
              nomeItens="justificativas"
              aoMudarPagina={setPagina}
            />
          </div>
        </Cartao>
      )}
    </div>
  );
}
