"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Activity, FileDown, Ruler, Scale, TrendingUp } from "lucide-react";
import { useConsulta } from "@/hooks/useConsulta";
import { buscarAluno } from "@/services/alunos";
import { listarAlertas, listarMedicoes } from "@/services/nutricao";
import { formatarData, formatarDataHora } from "@/lib/datas";
import { formatarNumero } from "@/lib/numeros";
import { exportarPdf } from "@/lib/pdf";
import { ROTAS } from "@/constants/rotas";
import type { Medicao } from "@/types/nutricao";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { GradeDeCartoes } from "@/components/ui/GradeDeCartoes";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { GraficoBarras } from "@/components/ui/GraficoBarras";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import { BlocoMetas } from "./_components/BlocoMetas";
import { BlocoPlano } from "./_components/BlocoPlano";
import { destinoDoMenu } from "@/hooks/useVoltar";
import { BotaoVoltar } from "@/components/layout/BotaoVoltar";

const colunas: ColunaTabela<Medicao>[] = [
  { chave: "data", cabecalho: "Data", renderizar: (m) => formatarData(m.data) },
  { chave: "peso", cabecalho: "Peso", renderizar: (m) => `${formatarNumero(m.pesoKg, 2)} kg` },
  { chave: "altura", cabecalho: "Altura", renderizar: (m) => `${formatarNumero(m.alturaM, 2)} m` },
  { chave: "imc", cabecalho: "IMC", renderizar: (m) => (m.imc === null ? "—" : formatarNumero(m.imc)) },
  { chave: "registradoPor", cabecalho: "Registrado por", renderizar: (m) => m.registradoPor?.nome ?? "—" },
];

export default function EvolucaoAlunoClient() {
  const { id } = useParams<{ id: string }>();
  const { dados, erro, carregando } = useConsulta(["evolucao-nutricional", id], () =>
    Promise.all([
      buscarAluno(id),
      listarMedicoes({ criancaId: id, ordem: "asc", limit: 100 }),
      listarAlertas({ criancaId: id, limit: 100 }),
    ]),
  );

  const voltar = <BotaoVoltar padrao={destinoDoMenu(ROTAS.nutricao)} />;

  if (carregando) return <Carregando />;
  if (erro || !dados) {
    return (
      <div className="flex flex-col gap-4">
        {voltar}
        <MensagemErro mensagem={erro || "Aluno não encontrado."} />
      </div>
    );
  }

  const [aluno, { data: medicoes }, { data: alertas }] = dados;
  const primeira = medicoes[0];
  const ultima = medicoes.at(-1);
  const variacao = primeira && ultima ? ultima.pesoKg - primeira.pesoKg : null;
  const sinal = variacao !== null && variacao > 0 ? "+" : "";

  return (
    <div className="grid gap-6 print:[print-color-adjust:exact]">
      {/* Só aparece no PDF */}
      <div className="hidden print:block">
        <h1 className="text-titulo-pagina text-texto">Evolução nutricional · {aluno.nome}</h1>
        <p className="text-corpo-sm text-texto-secundario">Gerado em {formatarDataHora(new Date().toISOString())}</p>
      </div>

      {/* Só aparece na tela */}
      {voltar}
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-titulo-pagina text-texto">Evolução nutricional</h1>
          <p className="text-corpo text-texto-secundario">
            {aluno.nome} ·{" "}
            <Link href={`${ROTAS.alunos}/${aluno.id}`} className="font-medium text-primaria hover:underline">
              Ver ficha
            </Link>
          </p>
        </div>
        <Botao
          variante="contorno"
          icone={<FileDown size={20} aria-hidden />}
          onClick={() => exportarPdf(`Evolução nutricional - ${aluno.nome}`)}
        >
          Exportar PDF
        </Botao>
      </div>

      {!ultima ? (
        <EstadoVazio mensagem="Este aluno ainda não tem medições." />
      ) : (
        <>
          <GradeDeCartoes rotulo="Medidas atuais">
            <CartaoMetrica
              titulo="Peso atual"
              valor={`${formatarNumero(ultima.pesoKg, 2)} kg`}
              icone={<Scale size={20} aria-hidden />}
            />
            <CartaoMetrica
              titulo="Altura atual"
              valor={`${formatarNumero(ultima.alturaM, 2)} m`}
              icone={<Ruler size={20} aria-hidden />}
              cor="azul"
            />
            <CartaoMetrica
              titulo="IMC atual"
              valor={ultima.imc === null ? "—" : formatarNumero(ultima.imc)}
              icone={<Activity size={20} aria-hidden />}
              cor="ambar"
            />
            <CartaoMetrica
              titulo="Variação de peso"
              valor={variacao === null ? "—" : `${sinal}${formatarNumero(variacao, 2)} kg`}
              icone={<TrendingUp size={20} aria-hidden />}
              cor="coral"
              variacao={{ texto: `desde ${formatarData(primeira.data)}`, tendencia: "neutra" }}
            />
          </GradeDeCartoes>

          <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
            <Cartao titulo="Evolução do peso" className="break-inside-avoid">
              <GraficoBarras
                itens={medicoes.map((m) => ({
                  chave: m.id,
                  rotulo: formatarData(m.data),
                  quantidade: m.pesoKg,
                  valorFormatado: `${formatarNumero(m.pesoKg, 2)} kg`,
                }))}
              />
            </Cartao>
            <Cartao titulo="Evolução do IMC" className="break-inside-avoid">
              <GraficoBarras
                cor="grafico-2"
                itens={medicoes.map((m) => ({
                  chave: m.id,
                  rotulo: formatarData(m.data),
                  quantidade: m.imc ?? 0,
                  valorFormatado: m.imc === null ? "—" : formatarNumero(m.imc),
                }))}
              />
            </Cartao>
          </div>

          <Cartao titulo="Medições" className="break-inside-avoid">
            <Tabela colunas={colunas} dados={medicoes} extrairChave={(m) => m.id} />
          </Cartao>
        </>
      )}

      <BlocoPlano criancaId={aluno.id} />
      <BlocoMetas criancaId={aluno.id} />

      <Cartao titulo="Alertas" className="break-inside-avoid">
        {!alertas.length ? (
          <EstadoVazio mensagem="Nenhum alerta para este aluno." />
        ) : (
          <ul className="grid gap-3">
            {alertas.map((alerta) => (
              <li key={alerta.id} className="grid gap-1 border-b border-divisor pb-3 last:border-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variante={alerta.resolvido ? "sucesso" : "aviso"}>
                    {alerta.resolvido ? "Resolvido" : "Aberto"}
                  </Badge>
                  <span className="text-corpo-sm text-texto-secundario">{formatarDataHora(alerta.createdAt)}</span>
                </div>
                <p className="whitespace-pre-line text-corpo text-texto">{alerta.descricao}</p>
                {alerta.resolvido && (
                  <p className="text-corpo-sm text-texto-secundario">
                    Resolvido por {alerta.resolvidoPor?.nome ?? "—"}
                    {alerta.resolvidoEm && ` em ${formatarDataHora(alerta.resolvidoEm)}`}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Cartao>
    </div>
  );
}
