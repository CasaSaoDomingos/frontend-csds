"use client";

import { useCallback, useState, type FormEvent } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { useConsulta } from "@/hooks/useConsulta";
import { criarAlerta, listarAlertas, resolverAlerta } from "@/services/nutricao";
import { formatarDataHora } from "@/lib/datas";
import type { AlertaNutricional } from "@/types/nutricao";
import { AreaTexto } from "@/components/ui/AreaTexto";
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
import { AbasNutricao } from "../_components/AbasNutricao";
import { useAlunosAtivos } from "../_components/useAlunosAtivos";

const POR_PAGINA = 10;
const MAX_DESCRICAO = 1000;

export default function AlertasPage() {
  const alunos = useAlunosAtivos();
  const [situacao, setSituacao] = useState<"abertos" | "resolvidos">("abertos");
  const [pagina, setPagina] = useState(1);
  const buscar = useCallback(
    () => listarAlertas({ resolvido: situacao === "resolvidos", page: pagina, limit: POR_PAGINA }),
    [situacao, pagina],
  );
  const { dados, erro, carregando, recarregar } = useConsulta(buscar);

  const [novoAberto, setNovoAberto] = useState(false);
  const [descricao, setDescricao] = useState("");
  const [paraResolver, setParaResolver] = useState<AlertaNutricional | null>(null);
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setOcupado(true);
    setFalha("");
    try {
      await criarAlerta(String(form.get("criancaId")), descricao.trim());
      setNovoAberto(false);
      setSituacao("abertos");
      setPagina(1);
      recarregar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível criar o alerta.");
    } finally {
      setOcupado(false);
    }
  }

  async function confirmarResolucao() {
    if (!paraResolver) return;
    setOcupado(true);
    setFalha("");
    try {
      await resolverAlerta(paraResolver.id);
      setParaResolver(null);
      recarregar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível resolver o alerta.");
    } finally {
      setOcupado(false);
    }
  }

  const colunas: ColunaTabela<AlertaNutricional>[] = [
    { chave: "criadoEm", cabecalho: "Criado em", renderizar: (a) => formatarDataHora(a.createdAt) },
    { chave: "aluno", cabecalho: "Aluno", renderizar: (a) => a.crianca.nome },
    { chave: "descricao", cabecalho: "Descrição", renderizar: (a) => <span className="whitespace-pre-line">{a.descricao}</span> },
    {
      chave: "situacao",
      cabecalho: "Situação",
      renderizar: (a) =>
        a.resolvido ? (
          <div className="grid gap-1">
            <Badge variante="sucesso">Resolvido</Badge>
            <span className="text-corpo-sm text-texto-secundario">
              {a.resolvidoPor?.nome ?? "—"} · {a.resolvidoEm ? formatarDataHora(a.resolvidoEm) : "—"}
            </span>
          </div>
        ) : (
          <Badge variante="aviso">Aberto</Badge>
        ),
    },
    {
      chave: "acoes",
      cabecalho: "Ações",
      renderizar: (a) =>
        a.resolvido ? null : (
          <Botao
            variante="contorno"
            tamanho="pequeno"
            icone={<CheckCircle2 size={16} aria-hidden />}
            onClick={() => {
              setFalha("");
              setParaResolver(a);
            }}
          >
            Marcar como resolvido
          </Botao>
        ),
    },
  ];

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-titulo-pagina text-texto">Nutrição</h1>
        <Botao
          icone={<Plus size={20} aria-hidden />}
          onClick={() => {
            setFalha("");
            setDescricao("");
            setNovoAberto(true);
          }}
        >
          Novo alerta
        </Botao>
      </div>
      <AbasNutricao />

      <Cartao>
        <div className="mb-4 max-w-xs">
          <Select
            label="Situação"
            value={situacao}
            opcoes={[
              { valor: "abertos", rotulo: "Abertos" },
              { valor: "resolvidos", rotulo: "Resolvidos" },
            ]}
            onChange={(e) => {
              setSituacao(e.target.value as "abertos" | "resolvidos");
              setPagina(1);
            }}
          />
        </div>
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} />
        ) : !dados?.data.length ? (
          <EstadoVazio mensagem={situacao === "abertos" ? "Nenhum alerta aberto." : "Nenhum alerta resolvido."} />
        ) : (
          <>
            <Tabela colunas={colunas} dados={dados.data} extrairChave={(a) => a.id} />
            <Paginacao
              paginaAtual={dados.meta.page}
              totalPaginas={dados.meta.totalPages}
              totalItens={dados.meta.total}
              itensPorPagina={POR_PAGINA}
              nomeItens="alertas"
              aoMudarPagina={setPagina}
            />
          </>
        )}
      </Cartao>

      <Modal aberto={novoAberto} aoFechar={() => setNovoAberto(false)} titulo="Novo alerta">
        <form onSubmit={salvar} className="grid gap-4">
          <Select label="Aluno" name="criancaId" placeholder="Selecione o aluno" opcoes={alunos} required />
          <AreaTexto
            label="Descrição"
            name="descricao"
            rows={4}
            minLength={3}
            maxLength={MAX_DESCRICAO}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            ajuda={`${descricao.length}/${MAX_DESCRICAO} caracteres (mínimo 3)`}
            required
          />
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setNovoAberto(false)} disabled={ocupado}>
              Cancelar
            </Botao>
            <Botao type="submit" disabled={ocupado}>
              {ocupado ? "Salvando..." : "Criar alerta"}
            </Botao>
          </div>
        </form>
      </Modal>

      <Modal aberto={paraResolver !== null} aoFechar={() => setParaResolver(null)} titulo="Resolver alerta">
        {paraResolver && (
          <div className="grid gap-4">
            <p className="text-corpo text-texto">
              Marcar como resolvido o alerta de <strong>{paraResolver.crianca.nome}</strong>? Ele sai da lista de
              abertos.
            </p>
            {falha && <MensagemErro mensagem={falha} />}
            <div className="flex justify-end gap-2">
              <Botao variante="contorno" onClick={() => setParaResolver(null)} disabled={ocupado}>
                Cancelar
              </Botao>
              <Botao onClick={confirmarResolucao} disabled={ocupado}>
                {ocupado ? "Salvando..." : "Marcar como resolvido"}
              </Botao>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
