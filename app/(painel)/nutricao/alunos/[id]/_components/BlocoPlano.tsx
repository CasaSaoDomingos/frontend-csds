"use client";

import { useCallback, useState, type FormEvent } from "react";
import { useConsulta } from "@/hooks/useConsulta";
import { criarPlano, editarPlano, encerrarPlano, listarPlanos } from "@/services/nutricao";
import { formatarData } from "@/lib/datas";
import type { PlanoAlimentar } from "@/types/nutricao";
import { AreaTexto } from "@/components/ui/AreaTexto";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";

/** Data da API (meia-noite UTC) no formato do campo de data: "AAAA-MM-DD". */
const paraCampo = (iso: string | null) => (iso ? iso.slice(0, 10) : "");
const vigencia = (plano: PlanoAlimentar) =>
  `${formatarData(plano.vigenteDe)} até ${plano.vigenteAte ? formatarData(plano.vigenteAte) : "sem data de fim"}`;

type Edicao = { modo: "novo" } | { modo: "editar"; plano: PlanoAlimentar };

/** Plano alimentar ativo, histórico e criação ou edição. Criar um novo encerra o ativo. */
export function BlocoPlano({ criancaId }: { criancaId: string }) {
  const buscar = useCallback(() => listarPlanos(criancaId), [criancaId]);
  const { dados, erro, carregando, recarregar } = useConsulta(buscar);
  const [edicao, setEdicao] = useState<Edicao | null>(null);
  const [encerrando, setEncerrando] = useState(false);
  const [falha, setFalha] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const ativo = dados?.find((plano) => plano.ativo);
  const historico = dados?.filter((plano) => !plano.ativo) ?? [];

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!edicao) return;
    const form = new FormData(evento.currentTarget);
    const dadosPlano = {
      orientacoes: String(form.get("orientacoes")).trim(),
      restricoes: String(form.get("restricoes")).trim() || null,
      vigenteDe: String(form.get("vigenteDe")) || undefined,
      vigenteAte: String(form.get("vigenteAte")) || null,
    };
    setOcupado(true);
    setFalha("");
    try {
      if (edicao.modo === "editar") await editarPlano(edicao.plano.id, dadosPlano);
      else await criarPlano(criancaId, dadosPlano);
      setEdicao(null);
      recarregar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível salvar o plano.");
    } finally {
      setOcupado(false);
    }
  }

  async function confirmarEncerramento() {
    if (!ativo) return;
    setOcupado(true);
    setFalha("");
    try {
      await encerrarPlano(ativo.id);
      setEncerrando(false);
      recarregar();
    } catch (e) {
      setFalha(e instanceof Error ? e.message : "Não foi possível encerrar o plano.");
    } finally {
      setOcupado(false);
    }
  }

  const planoEditado = edicao?.modo === "editar" ? edicao.plano : null;

  return (
    <Cartao
      titulo="Plano alimentar"
      className="break-inside-avoid"
      acao={
        <div className="flex gap-2 print:hidden">
          {ativo && (
            <>
              <Botao variante="fantasma" tamanho="pequeno" onClick={() => { setFalha(""); setEncerrando(true); }}>
                Encerrar
              </Botao>
              <Botao variante="contorno" tamanho="pequeno" onClick={() => { setFalha(""); setEdicao({ modo: "editar", plano: ativo }); }}>
                Editar
              </Botao>
            </>
          )}
          <Botao tamanho="pequeno" onClick={() => { setFalha(""); setEdicao({ modo: "novo" }); }}>
            Novo plano
          </Botao>
        </div>
      }
    >
      {carregando ? (
        <Carregando />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : (
        <div className="grid gap-4">
          {ativo ? (
            <div className="grid gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variante="sucesso">Ativo</Badge>
                <span className="text-corpo-sm text-texto-secundario">Vigência: {vigencia(ativo)}</span>
              </div>
              <p className="whitespace-pre-line text-corpo text-texto">{ativo.orientacoes}</p>
              {ativo.restricoes && (
                <p className="text-corpo text-texto">
                  <strong>Restrições:</strong> {ativo.restricoes}
                </p>
              )}
              <p className="text-corpo-sm text-texto-secundario">Criado por {ativo.criadoPor?.nome ?? "—"}</p>
            </div>
          ) : (
            <EstadoVazio mensagem="Nenhum plano alimentar ativo." />
          )}

          {historico.length > 0 && (
            <details className="text-corpo-sm" open>
              <summary className="cursor-pointer font-medium text-texto">Histórico ({historico.length})</summary>
              <ul className="mt-2 grid gap-2">
                {historico.map((plano) => (
                  <li key={plano.id} className="rounded-input bg-fundo p-3">
                    <p className="text-texto-secundario">
                      {vigencia(plano)} · encerrado
                      {plano.encerradoEm && ` em ${formatarData(plano.encerradoEm)}`}
                      {plano.encerradoPor && ` por ${plano.encerradoPor.nome}`}
                    </p>
                    <p className="whitespace-pre-line text-texto">{plano.orientacoes}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      <Modal
        aberto={edicao !== null}
        aoFechar={() => setEdicao(null)}
        titulo={planoEditado ? "Editar plano alimentar" : "Novo plano alimentar"}
      >
        <form key={planoEditado?.id ?? "novo"} onSubmit={salvar} className="grid gap-4">
          {!planoEditado && ativo && (
            <p className="rounded-input bg-ambar-suave p-3 text-corpo-sm text-marrom-historico">
              O plano ativo será encerrado e ficará no histórico.
            </p>
          )}
          <AreaTexto
            label="Orientações"
            name="orientacoes"
            rows={5}
            minLength={10}
            maxLength={5000}
            defaultValue={planoEditado?.orientacoes ?? ""}
            ajuda="De 10 a 5000 caracteres."
            required
          />
          <AreaTexto label="Restrições" name="restricoes" rows={2} maxLength={2000} defaultValue={planoEditado?.restricoes ?? ""} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Início da vigência" name="vigenteDe" type="date" defaultValue={paraCampo(planoEditado?.vigenteDe ?? null)} />
            <Input label="Fim da vigência" name="vigenteAte" type="date" defaultValue={paraCampo(planoEditado?.vigenteAte ?? null)} />
          </div>
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setEdicao(null)} disabled={ocupado}>
              Cancelar
            </Botao>
            <Botao type="submit" disabled={ocupado}>
              {ocupado ? "Salvando..." : "Salvar plano"}
            </Botao>
          </div>
        </form>
      </Modal>

      <Modal aberto={encerrando} aoFechar={() => setEncerrando(false)} titulo="Encerrar plano alimentar">
        <div className="grid gap-4">
          <p className="text-corpo text-texto">O plano sai de vigência e fica no histórico. Encerrar agora?</p>
          {falha && <MensagemErro mensagem={falha} />}
          <div className="flex justify-end gap-2">
            <Botao variante="contorno" onClick={() => setEncerrando(false)} disabled={ocupado}>
              Cancelar
            </Botao>
            <Botao variante="perigo" onClick={confirmarEncerramento} disabled={ocupado}>
              {ocupado ? "Encerrando..." : "Encerrar plano"}
            </Botao>
          </div>
        </div>
      </Modal>
    </Cartao>
  );
}
