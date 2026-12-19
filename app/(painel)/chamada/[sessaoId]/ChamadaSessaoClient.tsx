"use client";

import { useEffect, useState, type FormEvent } from "react";
import { formatarData } from "@/lib/datas";
import {
  abrirChamada,
  buscarChamada,
  salvarChamada,
} from "@/services/chamada";
import { criarRelato } from "@/services/relatos";
import { useSessao } from "@/contexts/SessaoContext";
import type { JustificativaResumo } from "@/types/justificativa";
import { JustificativaFalta } from "./_components/JustificativaFalta";
import { RegistroAulaCrianca } from "./_components/RegistroAulaCrianca";
import { listarRegistrosAula } from "@/services/registrosAula";
import type { RegistroAula } from "@/types/registroAula";
import type { Chamada, Marcacao, StatusPresenca } from "@/types/chamada";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Estrelas } from "@/components/ui/Estrelas";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { ROTAS } from "@/constants/rotas";
import { destinoDoMenu } from "@/hooks/useVoltar";
import { BotaoVoltar } from "@/components/layout/BotaoVoltar";

type ChamadaSessaoClientProps = {
  sessaoId: string;
};

type CriancaAlvoRelato = {
  id: string;
  nome: string;
};

function mapearMarcacoes(dados: Chamada): Record<string, Marcacao> {
  const mapa: Record<string, Marcacao> = {};
  for (const item of dados.presencas) {
    mapa[item.crianca.id] = {
      criancaId: item.crianca.id,
      status: item.status,
      comportamento: item.status === "PRESENTE" ? item.comportamento : null,
    };
  }
  return mapa;
}

export function ChamadaSessaoClient({ sessaoId }: ChamadaSessaoClientProps) {
  const { usuario } = useSessao();
  const ehCoordenacao = usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";
  const [chamada, setChamada] = useState<Chamada | null>(null);
  const [registros, setRegistros] = useState<Record<string, RegistroAula>>({});
  const [marcacoes, setMarcacoes] = useState<Record<string, Marcacao>>({});
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erroSalvar, setErroSalvar] = useState("");
  const [avisoSucesso, setAvisoSucesso] = useState("");

  // Modal de relato
  const [criancaRelato, setCriancaRelato] =
    useState<CriancaAlvoRelato | null>(null);
  const [textoRelato, setTextoRelato] = useState("");
  const [enviandoRelato, setEnviandoRelato] = useState(false);
  const [erroRelato, setErroRelato] = useState("");

  useEffect(() => {
    if (!sessaoId) return;
    let ativo = true;

    abrirChamada(sessaoId)
      .then(() => buscarChamada(sessaoId))
      .then((dados) => {
        if (!ativo) return;
        setChamada(dados);
        setMarcacoes(mapearMarcacoes(dados));
        setErro("");
      })
      .catch((err: unknown) => {
        if (!ativo) return;
        setErro(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar a chamada desta aula.",
        );
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [sessaoId]);

  // Notas e observações já registradas nesta aula (o professor recebe só as próprias).
  useEffect(() => {
    if (!sessaoId) return;
    let ativo = true;
    listarRegistrosAula({ sessaoId })
      .then((resposta) => {
        if (!ativo) return;
        setRegistros(Object.fromEntries(resposta.data.map((r) => [r.crianca.id, r])));
      })
      .catch(() => {
        // Sem os registros a chamada continua funcionando; o erro aparece ao tentar salvar.
      });
    return () => {
      ativo = false;
    };
  }, [sessaoId]);

  function atualizarRegistro(criancaId: string, registro: RegistroAula | null) {
    setRegistros((atual) => {
      const proximo = { ...atual };
      if (registro) proximo[criancaId] = registro;
      else delete proximo[criancaId];
      return proximo;
    });
  }

  function atualizarJustificativa(presencaId: string, justificativa: JustificativaResumo) {
    setChamada((atual) =>
      atual
        ? {
            ...atual,
            presencas: atual.presencas.map((p) => (p.id === presencaId ? { ...p, justificativa } : p)),
          }
        : atual,
    );
  }

  function marcarStatus(criancaId: string, status: StatusPresenca) {
    setAvisoSucesso("");
    setErroSalvar("");
    setMarcacoes((atual) => ({
      ...atual,
      [criancaId]: {
        criancaId,
        status,
        comportamento:
          status === "PRESENTE"
            ? (atual[criancaId]?.comportamento ?? null)
            : null,
      },
    }));
  }

  function marcarEstrelas(criancaId: string, comportamento: number) {
    setAvisoSucesso("");
    setErroSalvar("");
    setMarcacoes((atual) => ({
      ...atual,
      [criancaId]: {
        criancaId,
        status: "PRESENTE",
        comportamento,
      },
    }));
  }

  function marcarTodosPresentes() {
    if (!chamada) return;
    setAvisoSucesso("");
    setErroSalvar("");
    setMarcacoes((atual) => {
      const proximo: Record<string, Marcacao> = { ...atual };
      for (const item of chamada.presencas) {
        const id = item.crianca.id;
        proximo[id] = {
          criancaId: id,
          status: "PRESENTE",
          comportamento: atual[id]?.comportamento ?? null,
        };
      }
      return proximo;
    });
  }

  function abrirModalRelato(crianca: CriancaAlvoRelato) {
    setCriancaRelato(crianca);
    setTextoRelato("");
    setErroRelato("");
  }

  function fecharModalRelato() {
    if (enviandoRelato) return;
    setCriancaRelato(null);
    setTextoRelato("");
    setErroRelato("");
  }

  async function handleEnviarRelato(e: FormEvent) {
    e.preventDefault();
    if (!criancaRelato) return;

    const textoLimpo = textoRelato.trim();
    if (textoLimpo.length < 10) {
      setErroRelato("O relato deve ter pelo menos 10 caracteres.");
      return;
    }

    setEnviandoRelato(true);
    setErroRelato("");

    try {
      await criarRelato({
        sessaoId,
        criancaId: criancaRelato.id,
        texto: textoLimpo,
      });
      setAvisoSucesso(
        `Relato de comportamento registrado para ${criancaRelato.nome}.`,
      );
      setCriancaRelato(null);
      setTextoRelato("");
    } catch (err: unknown) {
      setErroRelato(
        err instanceof Error
          ? err.message
          : "Não foi possível registrar o relato.",
      );
    } finally {
      setEnviandoRelato(false);
    }
  }

  async function handleSalvar() {
    if (!sessaoId) return;
    setSalvando(true);
    setErroSalvar("");
    setAvisoSucesso("");

    try {
      const listaParaEnviar: Marcacao[] = Object.values(marcacoes).map((m) =>
        m.status === "PRESENTE"
          ? {
              criancaId: m.criancaId,
              status: "PRESENTE",
              comportamento: m.comportamento ?? null,
            }
          : {
              criancaId: m.criancaId,
              status: m.status,
            },
      );

      const atualizada = await salvarChamada(sessaoId, listaParaEnviar);
      setChamada(atualizada);
      setMarcacoes(mapearMarcacoes(atualizada));

      if (atualizada.sessao.status === "REALIZADA") {
        setAvisoSucesso("Chamada concluída! Aula marcada como realizada.");
      } else {
        setAvisoSucesso("Chamada salva com sucesso.");
      }
    } catch (err: unknown) {
      setErroSalvar(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar a chamada.",
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return <Carregando mensagem="Abrindo lista de chamada..." />;
  }

  if (erro || !chamada) {
    return (
      <div className="flex flex-col gap-4">
        <BotaoVoltar padrao={destinoDoMenu(ROTAS.chamada)} />
        <MensagemErro mensagem={erro || "Chamada não encontrada."} />
      </div>
    );
  }

  const { sessao, presencas } = chamada;
  // Os contadores acompanham as marcações da tela, antes mesmo de salvar.
  const marcacoesAtuais = presencas.map(
    (item) => marcacoes[item.crianca.id] ?? { status: item.status, comportamento: item.comportamento },
  );
  const resumo = {
    total: presencas.length,
    presentes: marcacoesAtuais.filter((m) => m.status === "PRESENTE").length,
    faltas: marcacoesAtuais.filter((m) => m.status === "FALTOU").length,
    pendentes: marcacoesAtuais.filter((m) => m.status === "PENDENTE").length,
    semAvaliacao: marcacoesAtuais.filter((m) => m.status === "PRESENTE" && m.comportamento == null).length,
  };

  return (
    <div className="space-y-6">
      <BotaoVoltar padrao={destinoDoMenu(ROTAS.chamada)} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-titulo-pagina text-texto">
              {sessao.oficina.nome}
            </h1>
            <Badge
              variante={sessao.status === "REALIZADA" ? "sucesso" : "info"}
            >
              {sessao.status === "REALIZADA" ? "Realizada" : "Agendada"}
            </Badge>
          </div>
          <p className="text-corpo-sm text-texto-secundario">
            Turma <strong>{sessao.turma.nome}</strong> •{" "}
            {formatarData(sessao.data)} ({sessao.horaInicio} – {sessao.horaFim})
          </p>
        </div>
      </div>

      <Cartao>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="rounded-input bg-fundo p-3">
            <p className="text-corpo-sm text-texto-secundario">Total</p>
            <p className="text-titulo-cartao text-texto">{resumo.total}</p>
          </div>
          <div className="rounded-input bg-verde-suave p-3">
            <p className="text-corpo-sm text-texto-secundario">Presentes</p>
            <p className="text-titulo-cartao text-texto">{resumo.presentes}</p>
          </div>
          <div className="rounded-input bg-coral-suave p-3">
            <p className="text-corpo-sm text-texto-secundario">Faltas</p>
            <p className="text-titulo-cartao text-texto">{resumo.faltas}</p>
          </div>
          <div className="rounded-input bg-fundo p-3">
            <p className="text-corpo-sm text-texto-secundario">Pendentes</p>
            <p className="text-titulo-cartao text-texto">{resumo.pendentes}</p>
          </div>
          <div className="col-span-2 rounded-input bg-ambar-suave p-3 sm:col-span-1">
            <p className="text-corpo-sm text-texto-secundario">Avaliação</p>
            <p className="text-corpo-sm font-bold text-texto">
              Faltam avaliar {resumo.semAvaliacao}
            </p>
          </div>
        </div>
      </Cartao>

      <div>
        <Botao
          variante="primario"
          onClick={marcarTodosPresentes}
          disabled={salvando || presencas.length === 0}
        >
          Marcar todos como presentes
        </Botao>
      </div>

      {erroSalvar && <MensagemErro mensagem={erroSalvar} />}

      {avisoSucesso && (
        <div className="rounded-input bg-verde-suave p-4 text-corpo-sm font-bold text-texto">
          {avisoSucesso}
        </div>
      )}

      {presencas.length === 0 ? (
        <EstadoVazio mensagem="Nenhuma criança matriculada nesta oficina/turma." />
      ) : (
        <div className="space-y-3">
          {presencas.map((item) => {
            const atual = marcacoes[item.crianca.id] ?? {
              criancaId: item.crianca.id,
              status: item.status,
              comportamento: item.comportamento,
            };
            const estaPresente = atual.status === "PRESENTE";
            const faltou = atual.status === "FALTOU";

            return (
              <Cartao key={item.crianca.id}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-bold text-texto">{item.crianca.nome}</p>
                    <p className="text-corpo-sm text-texto-secundario">
                      Status:{" "}
                      {estaPresente
                        ? "Presente"
                        : faltou
                          ? "Faltou"
                          : "Pendente"}
                    </p>
                    {item.status === "PRESENTE" && (
                      <div className="mt-2">
                        <RegistroAulaCrianca
                          sessaoId={sessaoId}
                          criancaId={item.crianca.id}
                          nomeCrianca={item.crianca.nome}
                          registro={registros[item.crianca.id]}
                          aoAlterar={(r) => atualizarRegistro(item.crianca.id, r)}
                        />
                      </div>
                    )}
                    {/* Só dá para justificar uma falta que já foi salva na chamada. */}
                    {item.status === "FALTOU" && faltou && (
                      <div className="mt-2">
                        <JustificativaFalta
                          presencaId={item.id}
                          nomeCrianca={item.crianca.nome}
                          justificativa={item.justificativa}
                          ehCoordenacao={ehCoordenacao}
                          aoSalvar={(j) => atualizarJustificativa(item.id, j)}
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <div className="flex flex-wrap gap-2">
                      <Botao
                        variante={estaPresente ? "primario" : "contorno"}
                        tamanho="pequeno"
                        onClick={() =>
                          marcarStatus(item.crianca.id, "PRESENTE")
                        }
                        disabled={salvando}
                      >
                        Presente
                      </Botao>
                      <Botao
                        variante={faltou ? "perigo" : "contorno"}
                        tamanho="pequeno"
                        onClick={() => marcarStatus(item.crianca.id, "FALTOU")}
                        disabled={salvando}
                      >
                        Faltou
                      </Botao>
                      <Botao
                        variante="contorno"
                        tamanho="pequeno"
                        onClick={() =>
                          abrirModalRelato({
                            id: item.crianca.id,
                            nome: item.crianca.nome,
                          })
                        }
                        disabled={salvando}
                      >
                        Relatar
                      </Botao>
                    </div>

                    {estaPresente && (
                      <div className="flex items-center gap-2 pt-1 sm:pt-0">
                        <span className="text-corpo-sm text-texto-secundario">
                          Estrelas:
                        </span>
                        <Estrelas
                          valor={atual.comportamento ?? null}
                          aoMudar={(nota) =>
                            marcarEstrelas(item.crianca.id, nota)
                          }
                          desabilitado={salvando}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </Cartao>
            );
          })}
        </div>
      )}

      {presencas.length > 0 && (
        <div className="flex justify-end pt-2">
          <Botao onClick={handleSalvar} disabled={salvando}>
            {salvando ? "Salvando chamada..." : "Salvar chamada"}
          </Botao>
        </div>
      )}

      <Modal
        aberto={Boolean(criancaRelato)}
        aoFechar={fecharModalRelato}
        titulo="Relato de comportamento"
      >
        <form onSubmit={handleEnviarRelato} className="space-y-4">
          <p className="text-corpo-sm text-texto-secundario">
            Aluno(a): <strong>{criancaRelato?.nome}</strong>
          </p>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="texto-relato"
              className="text-corpo-sm font-medium text-texto"
            >
              Descrição do ocorrido
            </label>
            <textarea
              id="texto-relato"
              rows={4}
              minLength={10}
              maxLength={2000}
              required
              value={textoRelato}
              onChange={(e) => {
                setTextoRelato(e.target.value);
                if (erroRelato) setErroRelato("");
              }}
              placeholder="Descreva o comportamento ou situação observada durante a aula..."
              className="w-full rounded-input border-(length:--borda-input) border-divisor bg-superficie px-3 py-2.5 text-corpo text-texto outline-none focus:border-secundaria focus:ring-4 focus:ring-azul-suave"
            />
            <div className="flex items-center justify-between text-corpo-sm text-texto-secundario">
              <span>Mínimo de 10 caracteres</span>
              <span>{textoRelato.length}/2000</span>
            </div>
          </div>

          {erroRelato && <MensagemErro mensagem={erroRelato} />}

          <div className="flex justify-end gap-2">
            <Botao
              type="button"
              variante="contorno"
              onClick={fecharModalRelato}
              disabled={enviandoRelato}
            >
              Cancelar
            </Botao>
            <Botao
              type="submit"
              disabled={enviandoRelato || textoRelato.trim().length < 10}
            >
              {enviandoRelato ? "Enviando..." : "Enviar relato"}
            </Botao>
          </div>
        </form>
      </Modal>
    </div>
  );
}