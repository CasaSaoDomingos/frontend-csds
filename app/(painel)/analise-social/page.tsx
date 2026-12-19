"use client";

import { useState, type ReactNode } from "react";
import { Accessibility, Bus, CalendarCheck, FileDown, HandCoins, Home, Users } from "lucide-react";
import { useConsulta } from "@/hooks/useConsulta";
import { buscarAnaliseSocial } from "@/services/relatorios";
import { exportarPdf } from "@/lib/pdf";
import { formatarDataHora } from "@/lib/datas";
import { formatarNumero } from "@/lib/numeros";
import type { ItemContagem, QuantidadePercentual } from "@/types/analise-social";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { GradeDeCartoes } from "@/components/ui/GradeDeCartoes";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { GraficoBarras } from "@/components/ui/GraficoBarras";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Select } from "@/components/ui/Select";
import { BotaoPdf, SecaoPdf } from "@/components/ui/SecaoPdf";

const pct = (valor: number) => `${valor.toLocaleString("pt-BR")}%`;
const comPercentual = (item: QuantidadePercentual) => `${item.quantidade} (${pct(item.percentual)})`;

/** Ano e filtros, para o título de cada PDF. */
type ContextoPdf = { ano: number; detalhe: string };

/** Cartão que pode ser exportado sozinho em PDF, com o título e os filtros no topo da folha. */
function CartaoRelatorio({
  titulo,
  contexto,
  children,
}: {
  titulo: string;
  contexto: ContextoPdf;
  children: ReactNode;
}) {
  return (
    <SecaoPdf
      titulo={`Análise social · ${contexto.ano} · ${titulo}`}
      detalhe={contexto.detalhe}
      className="break-inside-avoid"
    >
      <Cartao
        titulo={titulo}
        className="h-full"
        acao={<BotaoPdf nomeArquivo={`Análise social - ${contexto.ano} - ${titulo}`} descricao={`o relatório ${titulo}`} />}
      >
        {children}
      </Cartao>
    </SecaoPdf>
  );
}

/** Bloco com título e barras. Lista vazia mostra o estado vazio. */
function Bloco({
  titulo,
  itens,
  cor,
  contexto,
}: {
  titulo: string;
  itens: ItemContagem[] | { rotulo: string; quantidade: number }[];
  cor?: "grafico-1" | "grafico-2";
  contexto: ContextoPdf;
}) {
  return (
    <CartaoRelatorio titulo={titulo} contexto={contexto}>
      {itens.length ? <GraficoBarras itens={itens} cor={cor} /> : <EstadoVazio mensagem="Sem dados para os filtros." />}
    </CartaoRelatorio>
  );
}

export default function AnaliseSocialPage() {
  const [ano, setAno] = useState<number | undefined>();
  const [serie, setSerie] = useState("");
  const [bairro, setBairro] = useState("");
  const { dados, erro, carregando } = useConsulta(["analise-social", ano, serie, bairro], () =>
    buscarAnaliseSocial({ ano, serie: serie || undefined, bairro: bairro || undefined }),
  );

  if (erro) return <MensagemErro mensagem={erro} />;
  if (!dados) return <Carregando />;

  const { filtros, opcoes, cards, perfilAlunos, perfilFamilias, origem, saude, vulnerabilidade } = dados;
  const textoFiltros = [
    `Ano ${filtros.ano}`,
    filtros.serie ? `Série ${filtros.serie}` : "Todas as séries",
    filtros.bairro ? `Bairro ${filtros.bairro}` : "Todos os bairros",
  ].join(" · ");
  const freq = cards.frequencia;
  const contexto: ContextoPdf = {
    ano: filtros.ano,
    detalhe: `${textoFiltros} · Dados de ${formatarDataHora(dados.geradoEm)}`,
  };

  return (
    <div className="grid gap-6 print:[print-color-adjust:exact]">
      {/* Só aparece no PDF */}
      <div className="hidden print:block">
        <h1 className="text-titulo-pagina text-texto">Análise social · {filtros.ano}</h1>
        <p className="text-corpo-sm text-texto-secundario">
          {textoFiltros} · Dados de {formatarDataHora(dados.geradoEm)}
        </p>
      </div>

      {/* Só aparece na tela */}
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-titulo-pagina text-texto">Análise social</h1>
          <p className="text-corpo-sm text-texto-secundario">Dados de {formatarDataHora(dados.geradoEm)}</p>
        </div>
        <Botao
          variante="contorno"
          icone={<FileDown size={20} aria-hidden />}
          onClick={() => exportarPdf(`Análise social - ${filtros.ano}`)}
        >
          Exportar tudo em PDF
        </Botao>
      </div>

      <Cartao className="print:hidden">
        <div className="grid gap-4 sm:grid-cols-3">
          <Select
            label="Ano"
            value={String(filtros.ano)}
            onChange={(e) => setAno(Number(e.target.value))}
            opcoes={opcoes.anos.map((a) => ({ valor: String(a), rotulo: String(a) }))}
          />
          <Select
            label="Série"
            placeholder="Todas"
            value={serie}
            onChange={(e) => setSerie(e.target.value)}
            opcoes={opcoes.series.map((s) => ({ valor: s, rotulo: s }))}
          />
          <Select
            label="Bairro"
            placeholder="Todos"
            value={bairro}
            onChange={(e) => setBairro(e.target.value)}
            opcoes={opcoes.bairros.map((b) => ({ valor: b, rotulo: b }))}
          />
        </div>
        {carregando && <p className="mt-2 text-corpo-sm text-texto-secundario">Atualizando...</p>}
      </Cartao>

      <SecaoPdf
        titulo={`Análise social · ${filtros.ano} · Resumo geral`}
        detalhe={contexto.detalhe}
        className="grid gap-4"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-titulo-cartao text-texto">Resumo geral</h2>
          <BotaoPdf nomeArquivo={`Análise social - ${filtros.ano} - Resumo geral`} descricao="o resumo geral" />
        </div>
        {/* 6 cartões: até 3 por linha, para formar 2 linhas iguais. */}
        <GradeDeCartoes maximo={3} rotulo="Resumo dos alunos">
          <CartaoMetrica titulo="Total de alunos" valor={cards.totalAlunos} icone={<Users size={20} aria-hidden />} />
          <CartaoMetrica
            titulo="Bolsa Família"
            valor={comPercentual(cards.bolsaFamilia)}
            icone={<HandCoins size={20} aria-hidden />}
            cor="ambar"
          />
          <CartaoMetrica
            titulo="Com deficiência"
            valor={comPercentual(cards.comDeficiencia)}
            icone={<Accessibility size={20} aria-hidden />}
            cor="azul"
          />
          <CartaoMetrica
            titulo="Pessoas por casa (média)"
            valor={cards.mediaPessoasPorCasa.valor === null ? "—" : formatarNumero(cards.mediaPessoasPorCasa.valor)}
            icone={<Home size={20} aria-hidden />}
            variacao={{ texto: `${cards.mediaPessoasPorCasa.informados} informados`, tendencia: "neutra" }}
          />
          <CartaoMetrica
            titulo="Precisam de transporte"
            valor={comPercentual(cards.precisamTransporte)}
            icone={<Bus size={20} aria-hidden />}
            cor="azul"
          />
          <CartaoMetrica
            titulo="Frequência média"
            valor={freq.taxaMedia === null ? "—" : pct(freq.taxaMedia)}
            icone={<CalendarCheck size={20} aria-hidden />}
            cor="coral"
            variacao={{
              texto: `${freq.abaixoDoLimite} abaixo de ${pct(freq.limite)} · ${freq.alunosComChamada} com chamada`,
              tendencia: freq.abaixoDoLimite > 0 ? "queda" : "neutra",
            }}
          />
        </GradeDeCartoes>
      </SecaoPdf>

      <h2 className="text-titulo-cartao text-texto">Perfil dos alunos</h2>
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        <Bloco titulo="Idade" itens={perfilAlunos.idade} contexto={contexto} />
        <Bloco titulo="Gênero" itens={perfilAlunos.genero} cor="grafico-2" contexto={contexto} />
        <Bloco titulo="Raça/cor" itens={perfilAlunos.racaCor} contexto={contexto} />
      </div>

      <h2 className="text-titulo-cartao text-texto">Perfil das famílias</h2>
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        <Bloco titulo="Escolaridade dos pais" itens={perfilFamilias.escolaridadePais} cor="grafico-2" contexto={contexto} />
        <Bloco titulo="Profissões mais comuns" itens={perfilFamilias.profissoes} contexto={contexto} />
        <Bloco titulo="Tamanho das famílias" itens={perfilFamilias.tamanhoFamilias} cor="grafico-2" contexto={contexto} />
      </div>

      <h2 className="text-titulo-cartao text-texto">Origem</h2>
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <Bloco titulo="Alunos por bairro" itens={origem.porBairro} contexto={contexto} />
        <Bloco titulo="Escolas de origem" itens={origem.escolas} cor="grafico-2" contexto={contexto} />
      </div>

      <h2 className="text-titulo-cartao text-texto">Saúde</h2>
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <CartaoRelatorio titulo="Condições de saúde" contexto={contexto}>
          <p className="mb-4 text-corpo-sm text-texto-secundario">
            Com alguma condição: {saude.comAlgumaCondicao.quantidade} ({pct(saude.comAlgumaCondicao.percentual)})
          </p>
          {saude.condicoes.length ? <GraficoBarras itens={saude.condicoes} /> : <EstadoVazio mensagem="Sem dados para os filtros." />}
        </CartaoRelatorio>
        <Bloco titulo="Restrições alimentares" itens={saude.restricoesAlimentares} cor="grafico-2" contexto={contexto} />
      </div>

      <h2 className="text-titulo-cartao text-texto">Vulnerabilidade</h2>
      <CartaoRelatorio titulo="Vulnerabilidade por nível" contexto={contexto}>
        <p className="mb-4 text-corpo-sm text-texto-secundario">
          Índice médio da Casa:{" "}
          <strong className="text-texto">
            {vulnerabilidade.indiceMedioPercentual === null ? "—" : pct(vulnerabilidade.indiceMedioPercentual)}
          </strong>
          {vulnerabilidade.mediaPontos !== null && ` · média de ${formatarNumero(vulnerabilidade.mediaPontos)} pontos`}
        </p>
        <GraficoBarras itens={vulnerabilidade.distribuicao} />
      </CartaoRelatorio>
    </div>
  );
}
