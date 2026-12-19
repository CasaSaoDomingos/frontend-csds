"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useConsulta } from "@/hooks/useConsulta";
import { excluirMedicao, listarMedicoes, registrarMedicao } from "@/services/nutricao";
import { formatarData } from "@/lib/datas";
import { formatarNumero } from "@/lib/numeros";
import { ROTAS } from "@/constants/rotas";
import type { AlertaNutricional, Medicao } from "@/types/nutricao";
import { Botao, classesBotao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Paginacao } from "@/components/ui/Paginacao";
import { Select } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";
import { AbasNutricao } from "./_components/AbasNutricao";
import { useAlunosAtivos } from "./_components/useAlunosAtivos";

const POR_PAGINA = 10;
const hoje = () => new Date().toLocaleDateString("sv-SE");

export default function MedicoesPage() {
  const alunos = useAlunosAtivos();
  const [criancaId, setCriancaId] = useState("");
  const [pagina, setPagina] = useState(1);
  const { dados, erro, carregando, recarregar } = useConsulta(["medicoes", criancaId, pagina], () =>
    listarMedicoes({ criancaId: criancaId || undefined, page: pagina, limit: POR_PAGINA }),
  );

  const [novaAberta, setNovaAberta] = useState(false);
  /** Alerta que a última medição abriu (queda do IMC), para avisar na tela. */
  const [alertaAberto, setAlertaAberto] = useState<AlertaNutricional | null>(null);
  const [paraExcluir, setParaExcluir] = useState<Medicao | null>(null);
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setOcupado(true);
    setFalha("");
    try {
      const { alerta } = await registrarMedicao({
        criancaId: String(form.get("criancaId")),
        pesoKg: Number(form.get("pesoKg")),
        alturaM: Number(form.get("alturaM")),
        data: String(form.get("data")) || undefined,
      });
      setAlertaAberto(alerta);
      setNovaAberta(false);
      recarregar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível registrar a medição.");
    } finally {
      setOcupado(false);
    }
  }

  async function confirmarExclusao() {
    if (!paraExcluir) return;
    setOcupado(true);
    setFalha("");
    try {
      await excluirMedicao(paraExcluir.id);
      setParaExcluir(null);
      recarregar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível excluir a medição.");
    } finally {
      setOcupado(false);
    }
  }

  const colunas: ColunaTabela<Medicao>[] = [
    { chave: "data", cabecalho: "Data", renderizar: (m) => formatarData(m.data) },
    { chave: "aluno", cabecalho: "Aluno", renderizar: (m) => m.crianca.nome },
    { chave: "peso", cabecalho: "Peso", renderizar: (m) => `${formatarNumero(m.pesoKg, 2)} kg` },
    { chave: "altura", cabecalho: "Altura", renderizar: (m) => `${formatarNumero(m.alturaM, 2)} m` },
    { chave: "imc", cabecalho: "IMC", renderizar: (m) => (m.imc === null ? "—" : formatarNumero(m.imc)) },
    { chave: "registradoPor", cabecalho: "Registrado por", renderizar: (m) => m.registradoPor?.nome ?? "—" },
    {
      chave: "acoes",
      cabecalho: "Ações",
      renderizar: (m) => (
        <div className="flex gap-2">
          <Link
            href={`${ROTAS.nutricao}/alunos/${m.crianca.id}`}
            className="rounded-botao-sm border border-divisor px-3 py-1 text-corpo-sm font-medium text-primaria hover:bg-fundo"
          >
            Ver evolução
          </Link>
          <Botao
            variante="fantasma"
            tamanho="pequeno"
            icone={<Trash2 size={16} aria-hidden />}
            onClick={() => {
              setFalha("");
              setParaExcluir(m);
            }}
          >
            Excluir
          </Botao>
        </div>
      ),
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-titulo-pagina text-texto">Nutrição</h1>
        <Botao
          icone={<Plus size={20} aria-hidden />}
          onClick={() => {
            setFalha("");
            setNovaAberta(true);
          }}
        >
          Nova medição
        </Botao>
      </div>
      <AbasNutricao />

      {alertaAberto && (
        <div role="status" className="flex flex-wrap items-start justify-between gap-3 rounded-input bg-ambar-suave p-4 text-corpo-sm text-texto">
          <div className="grid gap-1">
            <p className="font-bold">Alerta aberto para {alertaAberto.crianca.nome}</p>
            <p>{alertaAberto.descricao}</p>
          </div>
          <div className="flex gap-2">
            <Link href={`${ROTAS.nutricao}/alertas`} className={classesBotao("contorno", "pequeno")}>
              Ver alertas
            </Link>
            <Botao variante="fantasma" tamanho="pequeno" onClick={() => setAlertaAberto(null)}>
              Fechar aviso
            </Botao>
          </div>
        </div>
      )}

      <Cartao>
        <div className="mb-4 max-w-sm">
          <Select
            label="Aluno"
            placeholder="Todos os alunos"
            value={criancaId}
            opcoes={alunos}
            onChange={(e) => {
              setCriancaId(e.target.value);
              setPagina(1);
            }}
          />
        </div>
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} />
        ) : !dados?.data.length ? (
          <EstadoVazio mensagem="Nenhuma medição registrada." />
        ) : (
          <>
            <Tabela colunas={colunas} dados={dados.data} extrairChave={(m) => m.id} />
            <Paginacao
              paginaAtual={dados.meta.page}
              totalPaginas={dados.meta.totalPages}
              totalItens={dados.meta.total}
              itensPorPagina={POR_PAGINA}
              nomeItens="medições"
              aoMudarPagina={setPagina}
            />
          </>
        )}
      </Cartao>

      <Modal aberto={novaAberta} aoFechar={() => setNovaAberta(false)} titulo="Nova medição">
        <form onSubmit={salvar} className="grid gap-4">
          <Select label="Aluno" name="criancaId" placeholder="Selecione o aluno" opcoes={alunos} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Peso (kg)" name="pesoKg" type="number" step="0.01" min="2" max="200" required />
            <Input label="Altura (m)" name="alturaM" type="number" step="0.01" min="0.4" max="2.5" required />
          </div>
          <Input label="Data" name="data" type="date" max={hoje()} defaultValue={hoje()} />
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setNovaAberta(false)} disabled={ocupado}>
              Cancelar
            </Botao>
            <Botao type="submit" disabled={ocupado}>
              {ocupado ? "Salvando..." : "Registrar"}
            </Botao>
          </div>
        </form>
      </Modal>

      <Modal aberto={paraExcluir !== null} aoFechar={() => setParaExcluir(null)} titulo="Excluir medição">
        {paraExcluir && (
          <div className="grid gap-4">
            <p className="text-corpo text-texto">
              Excluir a medição de <strong>{paraExcluir.crianca.nome}</strong> de {formatarData(paraExcluir.data)}?
              Use isto para corrigir um lançamento errado.
            </p>
            {falha && <MensagemErro mensagem={falha} />}
            <div className="flex justify-end gap-2">
              <Botao variante="contorno" onClick={() => setParaExcluir(null)} disabled={ocupado}>
                Cancelar
              </Botao>
              <Botao variante="perigo" onClick={confirmarExclusao} disabled={ocupado}>
                {ocupado ? "Excluindo..." : "Excluir"}
              </Botao>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
