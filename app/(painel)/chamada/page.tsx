"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatarData } from "@/lib/datas";
import { listarSessoesPorData } from "@/services/chamada";
import type { SessaoChamada } from "@/types/chamada";
import { Badge } from "@/components/ui/Badge";
import { Botao } from "@/components/ui/Botao";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Input } from "@/components/ui/Input";
import { MensagemErro } from "@/components/ui/MensagemErro";

function hojeIsoLocal(): string {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function varianteStatus(status: SessaoChamada["status"]) {
  if (status === "REALIZADA") return "sucesso" as const;
  if (status === "CANCELADA") return "perigo" as const;
  return "info" as const;
}

function rotuloStatus(status: SessaoChamada["status"]) {
  if (status === "REALIZADA") return "Realizada";
  if (status === "CANCELADA") return "Cancelada";
  return "Agendada";
}

export default function ChamadaListaPage() {
  const [dataSelecionada, setDataSelecionada] = useState<string>(() =>
    hojeIsoLocal(),
  );
  const [sessoes, setSessoes] = useState<SessaoChamada[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    listarSessoesPorData(dataSelecionada)
      .then((lista) => {
        if (!ativo) return;
        const ordenadas = [...lista].sort((a, b) =>
          a.horaInicio.localeCompare(b.horaInicio),
        );
        setSessoes(ordenadas);
        setErro("");
      })
      .catch((err: unknown) => {
        if (!ativo) return;
        setErro(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar as aulas do dia.",
        );
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [dataSelecionada]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-titulo-pagina text-texto">Chamada</h1>
          <p className="mt-1 text-corpo-sm text-texto-secundario">
            Selecione uma aula para registrar presenças e avaliar o
            comportamento.
          </p>
        </div>

        <div className="w-full sm:w-56">
          <Input
            label="Data da aula"
            type="date"
            max={hojeIsoLocal()}
            value={dataSelecionada}
            onChange={(e) => {
              if (!e.target.value) return;
              setCarregando(true);
              setDataSelecionada(e.target.value);
            }}
          />
        </div>
      </div>

      {carregando ? (
        <Carregando mensagem="Carregando aulas..." />
      ) : erro ? (
        <MensagemErro mensagem={erro} />
      ) : sessoes.length === 0 ? (
        <EstadoVazio mensagem="Nenhuma aula encontrada para esta data." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sessoes.map((sessao) => (
            <Cartao key={sessao.id}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-corpo-sm font-bold text-texto">
                      {sessao.horaInicio} – {sessao.horaFim}
                    </span>
                    <Badge variante={varianteStatus(sessao.status)}>
                      {rotuloStatus(sessao.status)}
                    </Badge>
                  </div>

                  <h2 className="text-titulo-cartao text-texto">
                    {sessao.oficina.nome}
                  </h2>

                  <p className="text-corpo-sm text-texto-secundario">
                    Turma: <strong>{sessao.turma.nome}</strong> •{" "}
                    {formatarData(sessao.data)}
                  </p>
                </div>

                <div className="shrink-0">
                  {sessao.status === "CANCELADA" ? (
                    <Botao variante="contorno" disabled>
                      Aula cancelada
                    </Botao>
                  ) : (
                    <Link href={`/chamada/${sessao.id}`}>
                      <Botao
                        variante={
                          sessao.status === "REALIZADA"
                            ? "contorno"
                            : "primario"
                        }
                      >
                        {sessao.status === "REALIZADA"
                          ? "Ver / editar chamada"
                          : "Fazer chamada"}
                      </Botao>
                    </Link>
                  )}
                </div>
              </div>
            </Cartao>
          ))}
        </div>
      )}
    </div>
  );
}
