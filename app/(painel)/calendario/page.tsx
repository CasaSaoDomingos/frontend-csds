"use client";

import { useEffect, useState, type FormEvent } from "react";
import { DIAS_SEMANA, nomeDiaSemana } from "@/constants/diasSemana";
import { useSessao } from "@/contexts/SessaoContext";
import { formatarData } from "@/lib/datas";
import {
  cancelarSessao,
  criarDiaNaoLetivo,
  desativarHorario,
  gerarSessoes,
  listarDiasNaoLetivos,
  listarHorarios,
  listarOficinasCalendario,
  listarProfessores,
  listarSessoes,
  listarTurmasCalendario,
  remarcarSessao,
  removerDiaNaoLetivo,
  salvarHorario,
} from "@/services/calendario";
import type {
  DiaNaoLetivo,
  HorarioAula,
  OpcaoSimples,
  ProfessorResumo,
  ResultadoGerarSessoes,
  SessaoAula,
  StatusSessao,
} from "@/types/calendario";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { Modal } from "@/components/ui/Modal";
import { AulaAvulsa } from "./_components/AulaAvulsa";
import { ProfessoresSessao } from "./_components/ProfessoresSessao";
import { Select } from "@/components/ui/Select";
import { Tabela, type ColunaTabela } from "@/components/ui/Tabela";

type AbaCalendario = "SEMANA" | "HORARIOS" | "DIAS_NAO_LETIVOS";

function paraIsoLocal(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function inicioDaSemana(referencia: Date): Date {
  const copia = new Date(
    referencia.getFullYear(),
    referencia.getMonth(),
    referencia.getDate(),
  );
  copia.setDate(copia.getDate() - copia.getDay());
  return copia;
}

function adicionarDias(data: Date, dias: number): Date {
  const copia = new Date(
    data.getFullYear(),
    data.getMonth(),
    data.getDate(),
  );
  copia.setDate(copia.getDate() + dias);
  return copia;
}

function varianteStatusSessao(status: StatusSessao) {
  if (status === "REALIZADA") return "sucesso" as const;
  if (status === "CANCELADA") return "perigo" as const;
  return "info" as const;
}

function rotuloStatusSessao(status: StatusSessao) {
  if (status === "REALIZADA") return "Realizada";
  if (status === "CANCELADA") return "Cancelada";
  return "Agendada";
}

export default function CalendarioPage() {
  const { usuario } = useSessao();
  const podeEditar =
    usuario?.role === "ADMIN" || usuario?.role === "COORDENADOR";

  const [abaAtiva, setAbaAtiva] = useState<AbaCalendario>("SEMANA");
  const [domingoSemana, setDomingoSemana] = useState<Date>(() =>
    inicioDaSemana(new Date()),
  );

  // Filtros e listas de apoio
  const [turmas, setTurmas] = useState<OpcaoSimples[]>([]);
  const [oficinas, setOficinas] = useState<OpcaoSimples[]>([]);
  const [professores, setProfessores] = useState<ProfessorResumo[]>([]);
  const [filtroTurmaId, setFiltroTurmaId] = useState("");
  const [filtroOficinaId, setFiltroOficinaId] = useState("");

  // Dados da semana
  const [sessoes, setSessoes] = useState<SessaoAula[]>([]);
  const [carregandoSessoes, setCarregandoSessoes] = useState(true);
  const [erroSessoes, setErroSessoes] = useState("");
  const [chaveRecargaSessoes, setChaveRecargaSessoes] = useState(0);

  // Dados de horários
  const [horarios, setHorarios] = useState<HorarioAula[]>([]);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [erroHorarios, setErroHorarios] = useState("");
  const [chaveRecargaHorarios, setChaveRecargaHorarios] = useState(0);

  // Dados de dias não letivos
  const [diasNaoLetivos, setDiasNaoLetivos] = useState<DiaNaoLetivo[]>([]);
  const [carregandoDias, setCarregandoDias] = useState(false);
  const [erroDias, setErroDias] = useState("");
  const [chaveRecargaDias, setChaveRecargaDias] = useState(0);

  // Modal: Gerar aulas
  const [modalGerarAberto, setModalGerarAberto] = useState(false);
  const [gerarDe, setGerarDe] = useState(() =>
    paraIsoLocal(inicioDaSemana(new Date())),
  );
  const [gerarAte, setGerarAte] = useState(() =>
    paraIsoLocal(adicionarDias(inicioDaSemana(new Date()), 6)),
  );
  const [gerando, setGerando] = useState(false);
  const [erroGerar, setErroGerar] = useState("");
  const [resultadoGerar, setResultadoGerar] =
    useState<ResultadoGerarSessoes | null>(null);

  // Modal: Remarcar aula
  const [sessaoParaRemarcar, setSessaoParaRemarcar] =
    useState<SessaoAula | null>(null);
  const [remarcarData, setRemarcarData] = useState("");
  const [remarcarHoraInicio, setRemarcarHoraInicio] = useState("");
  const [remarcarHoraFim, setRemarcarHoraFim] = useState("");
  const [remarcarJustificativa, setRemarcarJustificativa] = useState("");
  const [salvandoRemarcacao, setSalvandoRemarcacao] = useState(false);
  const [erroRemarcacao, setErroRemarcacao] = useState("");

  // Modal: Cancelar aula
  const [sessaoParaCancelar, setSessaoParaCancelar] =
    useState<SessaoAula | null>(null);
  const [cancelarJustificativa, setCancelarJustificativa] = useState("");
  const [salvandoCancelamento, setSalvandoCancelamento] = useState(false);
  const [erroCancelamento, setErroCancelamento] = useState("");

  // Modal: Criar / Editar horário
  const [modalHorarioAberto, setModalHorarioAberto] = useState(false);
  const [horarioEditando, setHorarioEditando] = useState<HorarioAula | null>(
    null,
  );
  const [horarioOficinaId, setHorarioOficinaId] = useState("");
  const [horarioTurmaId, setHorarioTurmaId] = useState("");
  const [horarioDiaSemana, setHorarioDiaSemana] = useState("1");
  const [horarioInicio, setHorarioInicio] = useState("08:00");
  const [horarioFim, setHorarioFim] = useState("09:00");
  const [horarioVigenteDe, setHorarioVigenteDe] = useState(() =>
    paraIsoLocal(new Date()),
  );
  const [horarioProfessorIds, setHorarioProfessorIds] = useState<string[]>([]);
  const [salvandoHorario, setSalvandoHorario] = useState(false);
  const [erroModalHorario, setErroModalHorario] = useState("");

  // Modal: Novo dia não letivo
  const [modalDiaAberto, setModalDiaAberto] = useState(false);
  const [diaData, setDiaData] = useState(() => paraIsoLocal(new Date()));
  const [diaDescricao, setDiaDescricao] = useState("");
  const [diaTurmaId, setDiaTurmaId] = useState("");
  const [salvandoDia, setSalvandoDia] = useState(false);
  const [erroModalDia, setErroModalDia] = useState("");

  const diasDaSemanaAtual = Array.from({ length: 7 }, (_, indice) =>
    adicionarDias(domingoSemana, indice),
  );
  const dataDe = paraIsoLocal(diasDaSemanaAtual[0]);
  const dataAte = paraIsoLocal(diasDaSemanaAtual[6]);

  // Carrega turmas, oficinas e professores (quando gestão)
  useEffect(() => {
    let ativo = true;

    Promise.all([
      listarTurmasCalendario(),
      listarOficinasCalendario(),
      podeEditar ? listarProfessores() : Promise.resolve([]),
    ])
      .then(([listaTurmas, listaOficinas, listaProfessores]) => {
        if (!ativo) return;
        setTurmas(listaTurmas);
        setOficinas(listaOficinas);
        setProfessores(listaProfessores);
      })
      .catch(() => {
        // Falhas isoladas não bloqueiam o calendário
      });

    return () => {
      ativo = false;
    };
  }, [podeEditar]);

  // Carrega sessões da semana
  useEffect(() => {
    let ativo = true;

    listarSessoes({
      de: dataDe,
      ate: dataAte,
      turmaId: filtroTurmaId || undefined,
      oficinaId: filtroOficinaId || undefined,
    })
      .then((lista) => {
        if (!ativo) return;
        setSessoes(lista);
        setErroSessoes("");
      })
      .catch((err: unknown) => {
        if (!ativo) return;
        setErroSessoes(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar as aulas da semana.",
        );
      })
      .finally(() => {
        if (ativo) setCarregandoSessoes(false);
      });

    return () => {
      ativo = false;
    };
  }, [dataDe, dataAte, filtroTurmaId, filtroOficinaId, chaveRecargaSessoes]);

  // Carrega horários (apenas gestão)
  useEffect(() => {
    if (!podeEditar || abaAtiva !== "HORARIOS") return;
    let ativo = true;

    listarHorarios()
      .then((lista) => {
        if (!ativo) return;
        setHorarios(lista);
        setErroHorarios("");
      })
      .catch((err: unknown) => {
        if (!ativo) return;
        setErroHorarios(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os horários.",
        );
      })
      .finally(() => {
        if (ativo) setCarregandoHorarios(false);
      });

    return () => {
      ativo = false;
    };
  }, [podeEditar, abaAtiva, chaveRecargaHorarios]);

  // Carrega dias não letivos (apenas gestão)
  useEffect(() => {
    if (!podeEditar || abaAtiva !== "DIAS_NAO_LETIVOS") return;
    let ativo = true;

    listarDiasNaoLetivos()
      .then((lista) => {
        if (!ativo) return;
        setDiasNaoLetivos(lista);
        setErroDias("");
      })
      .catch((err: unknown) => {
        if (!ativo) return;
        setErroDias(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os dias não letivos.",
        );
      })
      .finally(() => {
        if (ativo) setCarregandoDias(false);
      });

    return () => {
      ativo = false;
    };
  }, [podeEditar, abaAtiva, chaveRecargaDias]);

  function abrirModalGerar() {
    setGerarDe(dataDe);
    setGerarAte(dataAte);
    setErroGerar("");
    setResultadoGerar(null);
    setModalGerarAberto(true);
  }

  async function handleGerarAulas(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGerando(true);
    setErroGerar("");
    setResultadoGerar(null);

    try {
      const resultado = await gerarSessoes({ de: gerarDe, ate: gerarAte });
      setResultadoGerar(resultado);
      setCarregandoSessoes(true);
      setChaveRecargaSessoes((prev) => prev + 1);
    } catch (err: unknown) {
      setErroGerar(
        err instanceof Error ? err.message : "Não foi possível gerar as aulas.",
      );
    } finally {
      setGerando(false);
    }
  }

  function abrirModalRemarcar(sessao: SessaoAula) {
    setSessaoParaRemarcar(sessao);
    setRemarcarData(sessao.data.slice(0, 10));
    setRemarcarHoraInicio(sessao.horaInicio);
    setRemarcarHoraFim(sessao.horaFim);
    setRemarcarJustificativa("");
    setErroRemarcacao("");
  }

  async function handleRemarcar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sessaoParaRemarcar) return;

    const texto = remarcarJustificativa.trim();
    if (texto.length < 10 || texto.length > 500) {
      setErroRemarcacao("A justificativa deve ter entre 10 e 500 caracteres.");
      return;
    }

    setSalvandoRemarcacao(true);
    setErroRemarcacao("");

    try {
      await remarcarSessao(sessaoParaRemarcar.id, {
        data: remarcarData,
        horaInicio: remarcarHoraInicio,
        horaFim: remarcarHoraFim,
        justificativa: texto,
      });
      setSessaoParaRemarcar(null);
      setCarregandoSessoes(true);
      setChaveRecargaSessoes((prev) => prev + 1);
    } catch (err: unknown) {
      setErroRemarcacao(
        err instanceof Error
          ? err.message
          : "Não foi possível remarcar a aula.",
      );
    } finally {
      setSalvandoRemarcacao(false);
    }
  }

  function abrirModalCancelar(sessao: SessaoAula) {
    setSessaoParaCancelar(sessao);
    setCancelarJustificativa("");
    setErroCancelamento("");
  }

  async function handleCancelar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!sessaoParaCancelar) return;

    const texto = cancelarJustificativa.trim();
    if (texto.length < 10) {
      setErroCancelamento(
        "Informe uma justificativa com pelo menos 10 caracteres.",
      );
      return;
    }

    setSalvandoCancelamento(true);
    setErroCancelamento("");

    try {
      await cancelarSessao(sessaoParaCancelar.id, { justificativa: texto });
      setSessaoParaCancelar(null);
      setCarregandoSessoes(true);
      setChaveRecargaSessoes((prev) => prev + 1);
    } catch (err: unknown) {
      setErroCancelamento(
        err instanceof Error
          ? err.message
          : "Não foi possível cancelar a aula.",
      );
    } finally {
      setSalvandoCancelamento(false);
    }
  }

  function abrirModalHorario(horario?: HorarioAula) {
    if (horario) {
      setHorarioEditando(horario);
      setHorarioOficinaId(horario.oficina.id);
      setHorarioTurmaId(horario.turma.id);
      setHorarioDiaSemana(String(horario.diaSemana));
      setHorarioInicio(horario.horaInicio);
      setHorarioFim(horario.horaFim);
      setHorarioVigenteDe(horario.vigenteDe.slice(0, 10));
      setHorarioProfessorIds(horario.professores.map((p) => p.id));
    } else {
      setHorarioEditando(null);
      setHorarioOficinaId("");
      setHorarioTurmaId("");
      setHorarioDiaSemana("1");
      setHorarioInicio("08:00");
      setHorarioFim("09:00");
      setHorarioVigenteDe(paraIsoLocal(new Date()));
      setHorarioProfessorIds([]);
    }
    setErroModalHorario("");
    setModalHorarioAberto(true);
  }

  function alternarProfessor(idProfessor: string) {
    setHorarioProfessorIds((anteriores) =>
      anteriores.includes(idProfessor)
        ? anteriores.filter((id) => id !== idProfessor)
        : [...anteriores, idProfessor],
    );
  }

  async function handleSalvarHorario(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!horarioOficinaId || !horarioTurmaId) {
      setErroModalHorario("Selecione a oficina e a turma.");
      return;
    }
    if (horarioProfessorIds.length === 0) {
      setErroModalHorario("Selecione ao menos um professor.");
      return;
    }

    setSalvandoHorario(true);
    setErroModalHorario("");

    try {
      await salvarHorario(horarioEditando?.id ?? null, {
        oficinaId: horarioOficinaId,
        turmaId: horarioTurmaId,
        diaSemana: Number(horarioDiaSemana),
        horaInicio: horarioInicio,
        horaFim: horarioFim,
        vigenteDe: horarioVigenteDe,
        professorIds: horarioProfessorIds,
      });
      setModalHorarioAberto(false);
      setCarregandoHorarios(true);
      setChaveRecargaHorarios((prev) => prev + 1);
    } catch (err: unknown) {
      setErroModalHorario(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar o horário.",
      );
    } finally {
      setSalvandoHorario(false);
    }
  }

  async function handleDesativarHorario(id: string) {
    try {
      await desativarHorario(id);
      setCarregandoHorarios(true);
      setChaveRecargaHorarios((prev) => prev + 1);
    } catch (err: unknown) {
      setErroHorarios(
        err instanceof Error
          ? err.message
          : "Não foi possível desativar o horário.",
      );
    }
  }

  function abrirModalDiaNaoLetivo() {
    setDiaData(paraIsoLocal(new Date()));
    setDiaDescricao("");
    setDiaTurmaId("");
    setErroModalDia("");
    setModalDiaAberto(true);
  }

  async function handleCriarDiaNaoLetivo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!diaData || !diaDescricao.trim()) {
      setErroModalDia("Informe a data e a descrição.");
      return;
    }

    setSalvandoDia(true);
    setErroModalDia("");

    try {
      await criarDiaNaoLetivo({
        data: diaData,
        descricao: diaDescricao.trim(),
        turmaId: diaTurmaId || undefined,
      });
      setModalDiaAberto(false);
      setCarregandoDias(true);
      setChaveRecargaDias((prev) => prev + 1);
    } catch (err: unknown) {
      setErroModalDia(
        err instanceof Error
          ? err.message
          : "Não foi possível cadastrar o dia não letivo.",
      );
    } finally {
      setSalvandoDia(false);
    }
  }

  async function handleRemoverDiaNaoLetivo(id: string) {
    try {
      await removerDiaNaoLetivo(id);
      setCarregandoDias(true);
      setChaveRecargaDias((prev) => prev + 1);
    } catch (err: unknown) {
      setErroDias(
        err instanceof Error
          ? err.message
          : "Não foi possível remover o dia não letivo.",
      );
    }
  }

  const colunasHorarios: ColunaTabela<HorarioAula>[] = [
    {
      chave: "oficina",
      cabecalho: "Oficina",
      renderizar: (h) => <span className="font-bold">{h.oficina.nome}</span>,
    },
    {
      chave: "turma",
      cabecalho: "Turma",
      renderizar: (h) => h.turma.nome,
    },
    {
      chave: "dia",
      cabecalho: "Dia e horário",
      renderizar: (h) =>
        `${nomeDiaSemana(h.diaSemana)}, ${h.horaInicio} às ${h.horaFim}`,
    },
    {
      chave: "professores",
      cabecalho: "Professores",
      renderizar: (h) =>
        h.professores.length > 0
          ? h.professores.map((p) => p.nome).join(", ")
          : "—",
    },
    {
      chave: "status",
      cabecalho: "Status",
      renderizar: (h) => (
        <Badge variante={h.ativo ? "sucesso" : "neutro"}>
          {h.ativo ? "Ativo" : "Inativo"}
        </Badge>
      ),
    },
    {
      chave: "acoes",
      cabecalho: "Ações",
      renderizar: (h) => (
        <div className="flex flex-wrap gap-2">
          <Botao
            variante="contorno"
            tamanho="pequeno"
            onClick={() => abrirModalHorario(h)}
          >
            Editar
          </Botao>
          {h.ativo && (
            <Botao
              variante="perigo"
              tamanho="pequeno"
              onClick={() => handleDesativarHorario(h.id)}
            >
              Desativar
            </Botao>
          )}
        </div>
      ),
    },
  ];

  const colunasDiasNaoLetivos: ColunaTabela<DiaNaoLetivo>[] = [
    {
      chave: "data",
      cabecalho: "Data",
      renderizar: (d) => (
        <span className="font-bold">{formatarData(d.data)}</span>
      ),
    },
    {
      chave: "descricao",
      cabecalho: "Descrição",
      renderizar: (d) => d.descricao,
    },
    {
      chave: "turma",
      cabecalho: "Turma",
      renderizar: (d) => d.turma?.nome ?? "Todas as turmas",
    },
    {
      chave: "acoes",
      cabecalho: "Ações",
      renderizar: (d) => (
        <Botao
          variante="perigo"
          tamanho="pequeno"
          onClick={() => handleRemoverDiaNaoLetivo(d.id)}
        >
          Remover
        </Botao>
      ),
    },
  ];

  const opcoesTurmas = turmas.map((t) => ({ valor: t.id, rotulo: t.nome }));
  const opcoesOficinas = oficinas.map((o) => ({ valor: o.id, rotulo: o.nome }));

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-titulo-pagina text-texto">Calendário de aulas</h1>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            {podeEditar
              ? "Acompanhe a grade semanal, gerencie horários, dias não letivos e sessões."
              : "Acompanhe suas aulas agendadas na semana."}
          </p>
        </div>

        {podeEditar && (
          <div className="flex flex-wrap items-center gap-3">
            <Botao variante="contorno" onClick={abrirModalGerar}>
              Gerar aulas
            </Botao>
            <AulaAvulsa
              oficinas={oficinas}
              turmas={turmas}
              professores={professores}
              aoCriar={() => setChaveRecargaSessoes((c) => c + 1)}
            />
            {abaAtiva === "HORARIOS" && (
              <Botao onClick={() => abrirModalHorario()}>Novo horário</Botao>
            )}
            {abaAtiva === "DIAS_NAO_LETIVOS" && (
              <Botao onClick={abrirModalDiaNaoLetivo}>
                Novo dia não letivo
              </Botao>
            )}
          </div>
        )}
      </div>

      {/* Navegação por abas (apenas ADMIN e COORDENADOR) */}
      {podeEditar && (
        <div className="flex flex-wrap gap-2 border-b border-divisor pb-3">
          <Botao
            variante={abaAtiva === "SEMANA" ? "primario" : "contorno"}
            tamanho="pequeno"
            onClick={() => setAbaAtiva("SEMANA")}
          >
            Visão semanal
          </Botao>
          <Botao
            variante={abaAtiva === "HORARIOS" ? "primario" : "contorno"}
            tamanho="pequeno"
            onClick={() => {
              setCarregandoHorarios(true);
              setAbaAtiva("HORARIOS");
            }}
          >
            Horários
          </Botao>
          <Botao
            variante={
              abaAtiva === "DIAS_NAO_LETIVOS" ? "primario" : "contorno"
            }
            tamanho="pequeno"
            onClick={() => {
              setCarregandoDias(true);
              setAbaAtiva("DIAS_NAO_LETIVOS");
            }}
          >
            Dias não letivos
          </Botao>
        </div>
      )}

      {/* ABA 1: VISÃO SEMANAL */}
      {abaAtiva === "SEMANA" && (
        <div className="space-y-6">
          {/* Controles da semana + filtros */}
          <Cartao>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <Botao
                  variante="contorno"
                  tamanho="pequeno"
                  onClick={() => {
                    setCarregandoSessoes(true);
                    setDomingoSemana((atual) => adicionarDias(atual, -7));
                  }}
                >
                  ‹ Semana anterior
                </Botao>
                <Botao
                  variante="contorno"
                  tamanho="pequeno"
                  onClick={() => {
                    setCarregandoSessoes(true);
                    setDomingoSemana(inicioDaSemana(new Date()));
                  }}
                >
                  Semana atual
                </Botao>
                <Botao
                  variante="contorno"
                  tamanho="pequeno"
                  onClick={() => {
                    setCarregandoSessoes(true);
                    setDomingoSemana((atual) => adicionarDias(atual, 7));
                  }}
                >
                  Próxima semana ›
                </Botao>
                <span className="ml-2 text-corpo-sm font-bold text-texto">
                  {formatarData(`${dataDe}T00:00:00.000Z`)} a{" "}
                  {formatarData(`${dataAte}T00:00:00.000Z`)}
                </span>
              </div>

              <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2">
                <Select
                  label="Turma"
                  placeholder="Todas as turmas"
                  opcoes={opcoesTurmas}
                  value={filtroTurmaId}
                  onChange={(e) => {
                    setCarregandoSessoes(true);
                    setFiltroTurmaId(e.target.value);
                  }}
                />
                <Select
                  label="Oficina"
                  placeholder="Todas as oficinas"
                  opcoes={opcoesOficinas}
                  value={filtroOficinaId}
                  onChange={(e) => {
                    setCarregandoSessoes(true);
                    setFiltroOficinaId(e.target.value);
                  }}
                />
              </div>
            </div>
          </Cartao>

          {carregandoSessoes ? (
            <Carregando mensagem="Carregando aulas da semana..." />
          ) : erroSessoes ? (
            <MensagemErro mensagem={erroSessoes} />
          ) : (
            <div className="grid gap-4 md:grid-cols-7">
              {diasDaSemanaAtual.map((diaDataObj) => {
                const isoDia = paraIsoLocal(diaDataObj);
                const infoDia = DIAS_SEMANA[diaDataObj.getDay()];
                const aulasDoDia = sessoes
                  .filter((s) => s.data.slice(0, 10) === isoDia)
                  .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));

                return (
                  <section
                    key={isoDia}
                    className="flex flex-col gap-3 rounded-cartao bg-superficie p-4 shadow-suave"
                  >
                    <header className="border-b border-divisor pb-2">
                      <p className="text-corpo-sm font-bold text-texto">
                        {infoDia?.nome}
                      </p>
                      <p className="text-corpo-sm text-texto-secundario">
                        {formatarData(`${isoDia}T00:00:00.000Z`)}
                      </p>
                    </header>

                    {aulasDoDia.length === 0 ? (
                      <p className="py-4 text-center text-corpo-sm text-texto-secundario">
                        Sem aulas
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {aulasDoDia.map((aula) => (
                          <article
                            key={aula.id}
                            className="space-y-2 rounded-input border border-divisor bg-fundo p-3"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <span className="text-corpo-sm font-bold text-texto">
                                {aula.horaInicio} – {aula.horaFim}
                              </span>
                              <Badge
                                variante={varianteStatusSessao(aula.status)}
                              >
                                {rotuloStatusSessao(aula.status)}
                              </Badge>
                            </div>

                            <div>
                              <p className="font-bold text-texto">
                                {aula.oficina.nome}
                              </p>
                              <p className="text-corpo-sm text-texto-secundario">
                                Turma: {aula.turma.nome}
                              </p>
                            </div>

                            {aula.professores &&
                              aula.professores.length > 0 && (
                                <p className="text-corpo-sm text-texto-secundario">
                                  Prof.:{" "}
                                  {aula.professores
                                    .map((p) => p.nome)
                                    .join(", ")}
                                </p>
                              )}

                            {aula.dataOriginal && (
                              <p className="rounded-botao-sm bg-ambar-suave px-2 py-1 text-corpo-sm font-medium text-marrom-historico">
                                Remarcada de {formatarData(aula.dataOriginal)}
                              </p>
                            )}

                            {podeEditar && aula.status === "AGENDADA" && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                <Botao
                                  variante="contorno"
                                  tamanho="pequeno"
                                  onClick={() => abrirModalRemarcar(aula)}
                                >
                                  Remarcar
                                </Botao>
                                <ProfessoresSessao
                                  sessao={aula}
                                  professores={professores}
                                  aoAlterar={() => setChaveRecargaSessoes((c) => c + 1)}
                                />
                                <Botao
                                  variante="perigo"
                                  tamanho="pequeno"
                                  onClick={() => abrirModalCancelar(aula)}
                                >
                                  Cancelar
                                </Botao>
                              </div>
                            )}
                          </article>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ABA 2: HORÁRIOS (ADMIN e COORDENADOR) */}
      {podeEditar && abaAtiva === "HORARIOS" && (
        <div>
          {carregandoHorarios ? (
            <Carregando mensagem="Carregando horários..." />
          ) : erroHorarios ? (
            <MensagemErro mensagem={erroHorarios} />
          ) : horarios.length === 0 ? (
            <EstadoVazio mensagem="Nenhum horário cadastrado." />
          ) : (
            <Cartao>
              <Tabela
                colunas={colunasHorarios}
                dados={horarios}
                extrairChave={(item) => item.id}
              />
            </Cartao>
          )}
        </div>
      )}

      {/* ABA 3: DIAS NÃO LETIVOS (ADMIN e COORDENADOR) */}
      {podeEditar && abaAtiva === "DIAS_NAO_LETIVOS" && (
        <div>
          {carregandoDias ? (
            <Carregando mensagem="Carregando dias não letivos..." />
          ) : erroDias ? (
            <MensagemErro mensagem={erroDias} />
          ) : diasNaoLetivos.length === 0 ? (
            <EstadoVazio mensagem="Nenhum dia não letivo cadastrado." />
          ) : (
            <Cartao>
              <Tabela
                colunas={colunasDiasNaoLetivos}
                dados={diasNaoLetivos}
                extrairChave={(item) => item.id}
              />
            </Cartao>
          )}
        </div>
      )}

      {/* MODAL: GERAR AULAS */}
      <Modal
        aberto={modalGerarAberto}
        aoFechar={() => setModalGerarAberto(false)}
        titulo="Gerar aulas no período"
      >
        <form onSubmit={handleGerarAulas} className="space-y-4">
          {erroGerar && <MensagemErro mensagem={erroGerar} />}

          {resultadoGerar && (
            <div className="rounded-input bg-verde-suave p-4 text-corpo-sm text-texto">
              <p className="font-bold">Geração concluída com sucesso!</p>
              <p className="mt-1">
                Aulas criadas: <strong>{resultadoGerar.criadas}</strong> • Já
                existentes: <strong>{resultadoGerar.jaExistentes}</strong>
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Data inicial"
              type="date"
              value={gerarDe}
              onChange={(e) => setGerarDe(e.target.value)}
              required
            />
            <Input
              label="Data final"
              type="date"
              value={gerarAte}
              onChange={(e) => setGerarAte(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Botao
              variante="contorno"
              onClick={() => setModalGerarAberto(false)}
              disabled={gerando}
            >
              Fechar
            </Botao>
            <Botao type="submit" disabled={gerando}>
              {gerando ? "Gerando..." : "Gerar aulas"}
            </Botao>
          </div>
        </form>
      </Modal>

      {/* MODAL: REMARCAR AULA */}
      <Modal
        aberto={Boolean(sessaoParaRemarcar)}
        aoFechar={() => setSessaoParaRemarcar(null)}
        titulo="Remarcar aula"
      >
        {sessaoParaRemarcar && (
          <form onSubmit={handleRemarcar} className="space-y-4">
            {erroRemarcacao && <MensagemErro mensagem={erroRemarcacao} />}

            <p className="text-corpo-sm text-texto-secundario">
              <strong>{sessaoParaRemarcar.oficina.nome}</strong> • Turma{" "}
              <strong>{sessaoParaRemarcar.turma.nome}</strong>
            </p>

            <Input
              label="Nova data"
              type="date"
              value={remarcarData}
              onChange={(e) => setRemarcarData(e.target.value)}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Hora de início"
                type="time"
                value={remarcarHoraInicio}
                onChange={(e) => setRemarcarHoraInicio(e.target.value)}
                required
              />
              <Input
                label="Hora de término"
                type="time"
                value={remarcarHoraFim}
                onChange={(e) => setRemarcarHoraFim(e.target.value)}
                required
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="justificativa-remarcacao"
                className="text-corpo-sm font-medium text-texto"
              >
                Justificativa (10 a 500 caracteres)
              </label>
              <textarea
                id="justificativa-remarcacao"
                rows={3}
                minLength={10}
                maxLength={500}
                value={remarcarJustificativa}
                onChange={(e) => setRemarcarJustificativa(e.target.value)}
                className="rounded-input border-(length:--borda-input) border-divisor bg-superficie px-3 py-2 text-corpo text-texto outline-none focus:border-secundaria focus:ring-4 focus:ring-azul-suave"
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Botao
                variante="contorno"
                onClick={() => setSessaoParaRemarcar(null)}
                disabled={salvandoRemarcacao}
              >
                Voltar
              </Botao>
              <Botao type="submit" disabled={salvandoRemarcacao}>
                {salvandoRemarcacao ? "Salvando..." : "Confirmar remarcação"}
              </Botao>
            </div>
          </form>
        )}
      </Modal>

      {/* MODAL: CANCELAR AULA */}
      <Modal
        aberto={Boolean(sessaoParaCancelar)}
        aoFechar={() => setSessaoParaCancelar(null)}
        titulo="Cancelar aula"
      >
        {sessaoParaCancelar && (
          <form onSubmit={handleCancelar} className="space-y-4">
            {erroCancelamento && <MensagemErro mensagem={erroCancelamento} />}

            <p className="text-corpo-sm text-texto-secundario">
              <strong>{sessaoParaCancelar.oficina.nome}</strong> •{" "}
              {formatarData(sessaoParaCancelar.data)} (
              {sessaoParaCancelar.horaInicio} – {sessaoParaCancelar.horaFim})
            </p>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="justificativa-cancelamento"
                className="text-corpo-sm font-medium text-texto"
              >
                Justificativa do cancelamento
              </label>
              <textarea
                id="justificativa-cancelamento"
                rows={3}
                minLength={10}
                maxLength={500}
                value={cancelarJustificativa}
                onChange={(e) => setCancelarJustificativa(e.target.value)}
                className="rounded-input border-(length:--borda-input) border-divisor bg-superficie px-3 py-2 text-corpo text-texto outline-none focus:border-secundaria focus:ring-4 focus:ring-azul-suave"
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Botao
                variante="contorno"
                onClick={() => setSessaoParaCancelar(null)}
                disabled={salvandoCancelamento}
              >
                Voltar
              </Botao>
              <Botao
                type="submit"
                variante="perigo"
                disabled={salvandoCancelamento}
              >
                {salvandoCancelamento
                  ? "Cancelando..."
                  : "Confirmar cancelamento"}
              </Botao>
            </div>
          </form>
        )}
      </Modal>

      {/* MODAL: CRIAR / EDITAR HORÁRIO */}
      <Modal
        aberto={modalHorarioAberto}
        aoFechar={() => setModalHorarioAberto(false)}
        titulo={horarioEditando ? "Editar horário" : "Novo horário"}
      >
        <form onSubmit={handleSalvarHorario} className="space-y-4">
          {erroModalHorario && <MensagemErro mensagem={erroModalHorario} />}

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Oficina"
              placeholder="Selecione a oficina"
              opcoes={opcoesOficinas}
              value={horarioOficinaId}
              onChange={(e) => setHorarioOficinaId(e.target.value)}
              required
            />
            <Select
              label="Turma"
              placeholder="Selecione a turma"
              opcoes={opcoesTurmas}
              value={horarioTurmaId}
              onChange={(e) => setHorarioTurmaId(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Dia da semana"
              opcoes={DIAS_SEMANA.map((d) => ({
                valor: String(d.valor),
                rotulo: d.nome,
              }))}
              value={horarioDiaSemana}
              onChange={(e) => setHorarioDiaSemana(e.target.value)}
              required
            />
            <Input
              label="Vigente a partir de"
              type="date"
              value={horarioVigenteDe}
              onChange={(e) => setHorarioVigenteDe(e.target.value)}
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Hora de início"
              type="time"
              value={horarioInicio}
              onChange={(e) => setHorarioInicio(e.target.value)}
              required
            />
            <Input
              label="Hora de término"
              type="time"
              value={horarioFim}
              onChange={(e) => setHorarioFim(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <p className="text-corpo-sm font-medium text-texto">Professores</p>
            {professores.length === 0 ? (
              <p className="text-corpo-sm text-texto-secundario">
                Nenhum professor disponível.
              </p>
            ) : (
              <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-input border border-divisor p-3">
                {professores.map((prof) => (
                  <label
                    key={prof.id}
                    className="flex cursor-pointer items-center gap-2 text-corpo-sm text-texto"
                  >
                    <input
                      type="checkbox"
                      checked={horarioProfessorIds.includes(prof.id)}
                      onChange={() => alternarProfessor(prof.id)}
                    />
                    <span>{prof.nome}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Botao
              variante="contorno"
              onClick={() => setModalHorarioAberto(false)}
              disabled={salvandoHorario}
            >
              Cancelar
            </Botao>
            <Botao type="submit" disabled={salvandoHorario}>
              {salvandoHorario ? "Salvando..." : "Salvar horário"}
            </Botao>
          </div>
        </form>
      </Modal>

      {/* MODAL: NOVO DIA NÃO LETIVO */}
      <Modal
        aberto={modalDiaAberto}
        aoFechar={() => setModalDiaAberto(false)}
        titulo="Novo dia não letivo"
      >
        <form onSubmit={handleCriarDiaNaoLetivo} className="space-y-4">
          {erroModalDia && <MensagemErro mensagem={erroModalDia} />}

          <Input
            label="Data"
            type="date"
            value={diaData}
            onChange={(e) => setDiaData(e.target.value)}
            required
          />

          <Input
            label="Descrição (feriado, recesso...)"
            type="text"
            value={diaDescricao}
            onChange={(e) => setDiaDescricao(e.target.value)}
            required
          />

          <Select
            label="Turma (opcional)"
            placeholder="Todas as turmas"
            opcoes={opcoesTurmas}
            value={diaTurmaId}
            onChange={(e) => setDiaTurmaId(e.target.value)}
          />

          <div className="flex justify-end gap-3 pt-2">
            <Botao
              variante="contorno"
              onClick={() => setModalDiaAberto(false)}
              disabled={salvandoDia}
            >
              Cancelar
            </Botao>
            <Botao type="submit" disabled={salvandoDia}>
              {salvandoDia ? "Salvando..." : "Cadastrar"}
            </Botao>
          </div>
        </form>
      </Modal>
    </div>
  );
}
