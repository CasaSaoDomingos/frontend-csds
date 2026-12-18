"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CircleCheck, CircleX, FileDown, Percent, TriangleAlert } from "lucide-react";
import { useConsulta } from "@/hooks/useConsulta";
import { formatarData } from "@/lib/datas";
import { formatarNumero } from "@/lib/numeros";
import { exportarPdf } from "@/lib/pdf";
import { buscarFrequencia } from "@/services/frequencia";
import { listarOficinas } from "@/services/oficinas";
import { buscarParametros } from "@/services/parametros";
import { listarTurmas } from "@/services/turmas";
import type { AgrupamentoFrequencia, ContagemFrequencia, LinhaFrequencia } from "@/types/frequencia";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { GradeDeCartoes } from "@/components/ui/GradeDeCartoes";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Select } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";

const OPCOES_AGRUPAR = [
  { valor: "crianca", rotulo: "Por criança" },
  { valor: "oficina", rotulo: "Por oficina" },
  { valor: "turma", rotulo: "Por turma" },
  { valor: "mes", rotulo: "Por mês" },
];

const TITULO_COLUNA: Record<AgrupamentoFrequencia, string> = {
  crianca: "Criança",
  oficina: "Oficina",
  turma: "Turma",
  mes: "Mês",
};

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** "2026-11" -> "nov/2026". */
function rotuloMes(chave: string) {
  const [ano, mes] = chave.split("-");
  return `${MESES[Number(mes) - 1] ?? mes}/${ano}`;
}

function hojeIso() {
  const agora = new Date();
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function justificadas(n: number) {
  return n === 1 ? "1 justificada" : `${n} justificadas`;
}

function taxaTexto(taxa: number | null) {
  return taxa === null ? "—" : `${formatarNumero(taxa)}%`;
}

export default function PaginaFrequencia() {
  const hoje = hojeIso();
  const [agrupar, setAgrupar] = useState<AgrupamentoFrequencia>("crianca");
  const [de, setDe] = useState(`${hoje.slice(0, 8)}01`);
  const [ate, setAte] = useState(hoje);
  const [turmaId, setTurmaId] = useState("");
  const [oficinaId, setOficinaId] = useState("");

  const { dados, erro, carregando } = useConsulta(
    ["frequencia", agrupar, de, ate, turmaId, oficinaId],
    () =>
      buscarFrequencia({
        agrupar,
        de: de || undefined,
        ate: ate || undefined,
        turmaId: turmaId || undefined,
        oficinaId: oficinaId || undefined,
      }),
  );
  const { dados: parametros } = useConsulta("parametros", buscarParametros);
  const { dados: turmas } = useConsulta("turmas", listarTurmas);
  const { dados: oficinas } = useConsulta("oficinas", listarOficinas);

  const minimo = parametros?.limitePresenca ?? 75;
  const abaixo = (linha: ContagemFrequencia) => linha.taxaPresenca !== null && linha.taxaPresenca < minimo;

  // Por criança, quem está pior aparece primeiro; por mês, em ordem cronológica.
  const linhas = useMemo(() => {
    const lista = [...(dados?.linhas ?? [])];
    if (agrupar === "mes") return lista.sort((a, b) => a.chave.localeCompare(b.chave));
    return lista.sort((a, b) => (a.taxaPresenca ?? 101) - (b.taxaPresenca ?? 101) || a.nome.localeCompare(b.nome));
  }, [dados, agrupar]);

  const nomeTurma = turmas?.find((t) => t.id === turmaId)?.nome;
  const nomeOficina = oficinas?.find((o) => o.id === oficinaId)?.nome;
  const textoFiltros = [
    OPCOES_AGRUPAR.find((o) => o.valor === agrupar)?.rotulo,
    dados ? `${formatarData(dados.periodo.de)} a ${formatarData(dados.periodo.ate)}` : null,
    nomeTurma ? `Turma: ${nomeTurma}` : null,
    nomeOficina ? `Oficina: ${nomeOficina}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const colunas: ColunaTabela<LinhaFrequencia>[] = [
    {
      chave: "nome",
      cabecalho: TITULO_COLUNA[dados?.agrupadoPor ?? agrupar],
      renderizar: (linha) =>
        dados?.agrupadoPor === "crianca" ? (
          <Link href={`/alunos/${linha.chave}`} className="font-bold text-texto hover:underline">
            {linha.nome}
          </Link>
        ) : (
          <span className="font-bold text-texto">{dados?.agrupadoPor === "mes" ? rotuloMes(linha.chave) : linha.nome}</span>
        ),
    },
    { chave: "presentes", cabecalho: "Presenças", renderizar: (linha) => linha.presentes },
    {
      chave: "faltas",
      cabecalho: "Faltas",
      renderizar: (linha) => (
        <span>
          {linha.faltas}
          {linha.faltasJustificadas > 0 && (
            <span className="text-texto-secundario"> ({justificadas(linha.faltasJustificadas)})</span>
          )}
        </span>
      ),
    },
    { chave: "pendentes", cabecalho: "Sem chamada", renderizar: (linha) => linha.pendentes },
    {
      chave: "taxa",
      cabecalho: "Frequência",
      renderizar: (linha) => (
        <span className="flex flex-wrap items-center gap-2">
          <strong className="text-texto">{taxaTexto(linha.taxaPresenca)}</strong>
          {abaixo(linha) && <Badge variante="perigo">Abaixo de {minimo}%</Badge>}
        </span>
      ),
    },
  ];

  return (
    <div className="grid gap-6 print:[print-color-adjust:exact]">
      {/* Só aparece no PDF */}
      <div className="hidden print:block">
        <h1 className="text-titulo-pagina text-texto">Relatório de frequência</h1>
        <p className="text-corpo-sm text-texto-secundario">{textoFiltros}</p>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-titulo-pagina text-texto">Frequência</h1>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            Presenças ÷ (presenças + faltas). Abaixo de {minimo}% de presença o aluno entra em alerta
            (definido nas parametrizações).
          </p>
        </div>
        <Botao
          variante="contorno"
          icone={<FileDown size={20} aria-hidden />}
          disabled={!dados}
          onClick={() => exportarPdf(`Frequência - ${de || "início"} a ${ate || "hoje"}`)}
        >
          Exportar PDF
        </Botao>
      </div>

      <Cartao className="print:hidden">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            label="Agrupar"
            opcoes={OPCOES_AGRUPAR}
            value={agrupar}
            onChange={(e) => setAgrupar(e.target.value as AgrupamentoFrequencia)}
          />
          <Input label="De" type="date" value={de} max={ate || undefined} onChange={(e) => setDe(e.target.value)} />
          <Input label="Até" type="date" value={ate} min={de || undefined} onChange={(e) => setAte(e.target.value)} />
          <Select
            label="Turma"
            placeholder="Todas"
            opcoes={(turmas ?? []).map((t) => ({ valor: t.id, rotulo: t.nome }))}
            value={turmaId}
            onChange={(e) => setTurmaId(e.target.value)}
          />
          <Select
            label="Oficina"
            placeholder="Todas"
            opcoes={(oficinas ?? []).map((o) => ({ valor: o.id, rotulo: o.nome }))}
            value={oficinaId}
            onChange={(e) => setOficinaId(e.target.value)}
          />
        </div>
      </Cartao>

      {carregando && !dados ? (
        <Carregando />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : !dados ? null : (
        <>
          <GradeDeCartoes rotulo="Totais do período">
            <CartaoMetrica
              titulo="Frequência geral"
              valor={taxaTexto(dados.totais.taxaPresenca)}
              cor="verde"
              icone={<Percent size={20} aria-hidden />}
            />
            <CartaoMetrica
              titulo="Presenças"
              valor={String(dados.totais.presentes)}
              cor="verde"
              icone={<CircleCheck size={20} aria-hidden />}
            />
            <CartaoMetrica
              titulo="Faltas"
              valor={String(dados.totais.faltas)}
              cor="coral"
              icone={<CircleX size={20} aria-hidden />}
              variacao={{ texto: justificadas(dados.totais.faltasJustificadas), tendencia: "neutra" }}
            />
            <CartaoMetrica
              titulo={dados.agrupadoPor === "crianca" ? "Crianças abaixo do mínimo" : "Grupos abaixo do mínimo"}
              valor={String(linhas.filter(abaixo).length)}
              cor="ambar"
              icone={<TriangleAlert size={20} aria-hidden />}
            />
          </GradeDeCartoes>

          <Cartao titulo={`Detalhe ${OPCOES_AGRUPAR.find((o) => o.valor === dados.agrupadoPor)?.rotulo.toLowerCase()}`}>
            {linhas.length === 0 ? (
              <EstadoVazio mensagem="Nenhuma aula com chamada no período e filtros escolhidos." />
            ) : (
              <Tabela colunas={colunas} dados={linhas} extrairChave={(linha) => linha.chave} />
            )}
          </Cartao>
        </>
      )}
    </div>
  );
}
