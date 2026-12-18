"use client";

import { useState, type FormEvent } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { criarMeta, encerrarMeta, listarMetas } from "@/services/nutricao";
import { formatarData } from "@/lib/datas";
import { formatarNumero } from "@/lib/numeros";
import type { MetaNutricional, SituacaoMeta, TipoMeta } from "@/types/nutricao";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { EditarMeta } from "./EditarMeta";

type SituacaoFinal = Exclude<SituacaoMeta, "EM_ANDAMENTO">;

const SITUACOES: Record<SituacaoMeta, { rotulo: string; variante: "info" | "sucesso" | "perigo" | "neutro" }> = {
  EM_ANDAMENTO: { rotulo: "Em andamento", variante: "info" },
  ATINGIDA: { rotulo: "Atingida", variante: "sucesso" },
  NAO_ATINGIDA: { rotulo: "Não atingida", variante: "perigo" },
  CANCELADA: { rotulo: "Cancelada", variante: "neutro" },
};

const valor = (tipo: TipoMeta, numero: number | null) =>
  numero === null ? "—" : tipo === "PESO" ? `${formatarNumero(numero, 2)} kg` : formatarNumero(numero);
const amanha = () => new Date(Date.now() + 86_400_000).toLocaleDateString("sv-SE");

/** Metas de peso ou IMC, com o progresso calculado pela API a partir da última medição. */
export function BlocoMetas({ criancaId }: { criancaId: string }) {
  const { dados, erro, carregando, recarregar } = useConsulta(["metas-nutricao", criancaId], () =>
    listarMetas(criancaId),
  );
  const [novaAberta, setNovaAberta] = useState(false);
  const [tipo, setTipo] = useState<TipoMeta>("PESO");
  const [paraEncerrar, setParaEncerrar] = useState<MetaNutricional | null>(null);
  const [paraEditar, setParaEditar] = useState<MetaNutricional | null>(null);
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = new FormData(evento.currentTarget);
    setOcupado(true);
    setFalha("");
    try {
      await criarMeta({
        criancaId,
        tipo,
        valorAlvo: Number(form.get("valorAlvo")),
        prazo: String(form.get("prazo")),
        observacao: String(form.get("observacao")).trim() || null,
      });
      setNovaAberta(false);
      recarregar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível criar a meta.");
    } finally {
      setOcupado(false);
    }
  }

  async function encerrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!paraEncerrar) return;
    const situacao = String(new FormData(evento.currentTarget).get("situacao")) as SituacaoFinal;
    setOcupado(true);
    setFalha("");
    try {
      await encerrarMeta(paraEncerrar.id, situacao);
      setParaEncerrar(null);
      recarregar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível encerrar a meta.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <Cartao
      titulo="Metas"
      className="break-inside-avoid"
      acao={
        <div className="print:hidden">
          <Botao tamanho="pequeno" onClick={() => { setFalha(""); setTipo("PESO"); setNovaAberta(true); }}>
            Nova meta
          </Botao>
        </div>
      }
    >
      {carregando ? (
        <Carregando />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : !dados?.length ? (
        <EstadoVazio mensagem="Nenhuma meta cadastrada." />
      ) : (
        <ul className="grid gap-4">
          {dados.map((meta) => {
            const situacao = SITUACOES[meta.situacao];
            return (
              <li key={meta.id} className="grid gap-2 border-b border-divisor pb-4 last:border-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-corpo text-texto">
                      {meta.tipo === "PESO" ? "Peso" : "IMC"}: {valor(meta.tipo, meta.valorAlvo)}
                    </strong>
                    <Badge variante={situacao.variante}>{situacao.rotulo}</Badge>
                    {meta.prazoVencido && <Badge variante="aviso">Prazo vencido</Badge>}
                    {meta.situacao === "EM_ANDAMENTO" && meta.alvoAlcancado && <Badge variante="sucesso">Alvo alcançado</Badge>}
                  </div>
                  {meta.situacao === "EM_ANDAMENTO" && (
                    <div className="flex gap-2 print:hidden">
                      <Botao variante="contorno" tamanho="pequeno" onClick={() => setParaEditar(meta)}>
                        Editar
                      </Botao>
                      <Botao variante="contorno" tamanho="pequeno" onClick={() => { setFalha(""); setParaEncerrar(meta); }}>
                        Encerrar
                      </Botao>
                    </div>
                  )}
                </div>
                <p className="text-corpo-sm text-texto-secundario">
                  Início {valor(meta.tipo, meta.valorInicial)} · Atual {valor(meta.tipo, meta.valorAtual)}
                  {meta.medidoEm && ` (${formatarData(meta.medidoEm)})`} · Prazo {formatarData(meta.prazo)}
                </p>
                {meta.progresso !== null ? (
                  <div className="flex items-center gap-3">
                    <div
                      className="h-2.5 flex-1 rounded-botao-sm bg-fundo"
                      role="progressbar"
                      aria-valuenow={meta.progresso}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Progresso da meta"
                    >
                      <div className="h-full rounded-botao-sm bg-grafico-1" style={{ width: `${meta.progresso}%` }} />
                    </div>
                    <span className="text-corpo-sm font-bold text-texto">{meta.progresso}%</span>
                  </div>
                ) : (
                  <p className="text-corpo-sm text-texto-secundario">Sem medição para calcular o progresso.</p>
                )}
                {meta.observacao && <p className="text-corpo-sm text-texto">{meta.observacao}</p>}
              </li>
            );
          })}
        </ul>
      )}

      <Modal aberto={novaAberta} aoFechar={() => setNovaAberta(false)} titulo="Nova meta">
        <form onSubmit={salvar} className="grid gap-4">
          <Select
            label="Tipo"
            value={tipo}
            onChange={(e) => setTipo(e.target.value as TipoMeta)}
            opcoes={[
              { valor: "PESO", rotulo: "Peso (kg)" },
              { valor: "IMC", rotulo: "IMC" },
            ]}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {tipo === "PESO" ? (
              <Input key="peso" label="Peso-alvo (kg)" name="valorAlvo" type="number" step="0.01" min="2" max="200" required />
            ) : (
              <Input key="imc" label="IMC-alvo" name="valorAlvo" type="number" step="0.1" min="8" max="60" required />
            )}
            <Input label="Prazo" name="prazo" type="date" min={amanha()} required />
          </div>
          <AreaTexto label="Observação" name="observacao" rows={2} maxLength={2000} />
          <p className="text-corpo-sm text-texto-secundario">
            O progresso compara a última medição com o valor que o aluno tem hoje.
          </p>
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setNovaAberta(false)} disabled={ocupado}>
              Cancelar
            </Botao>
            <Botao type="submit" disabled={ocupado}>
              {ocupado ? "Salvando..." : "Criar meta"}
            </Botao>
          </div>
        </form>
      </Modal>

      {paraEditar && (
        <EditarMeta
          key={paraEditar.id}
          meta={paraEditar}
          aoFechar={() => setParaEditar(null)}
          aoSalvar={() => {
            setParaEditar(null);
            recarregar();
          }}
        />
      )}

      <Modal aberto={paraEncerrar !== null} aoFechar={() => setParaEncerrar(null)} titulo="Encerrar meta">
        <form onSubmit={encerrar} className="grid gap-4">
          <Select
            label="Situação final"
            name="situacao"
            defaultValue={paraEncerrar?.alvoAlcancado ? "ATINGIDA" : "NAO_ATINGIDA"}
            opcoes={[
              { valor: "ATINGIDA", rotulo: "Atingida" },
              { valor: "NAO_ATINGIDA", rotulo: "Não atingida" },
              { valor: "CANCELADA", rotulo: "Cancelada" },
            ]}
          />
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setParaEncerrar(null)} disabled={ocupado}>
              Cancelar
            </Botao>
            <Botao type="submit" disabled={ocupado}>
              {ocupado ? "Salvando..." : "Encerrar meta"}
            </Botao>
          </div>
        </form>
      </Modal>
    </Cartao>
  );
}
