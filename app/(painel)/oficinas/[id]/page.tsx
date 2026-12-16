"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { buscarOficina } from "@/services/oficinas";
import type { OficinaDetalhe } from "@/types/oficina";

function ConteudoDetalheOficina() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [oficina, setOficina] = useState<OficinaDetalhe | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!id) return;
    buscarOficina(id)
      .then(setOficina)
      .catch((e: Error) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, [id]);

  if (carregando) return <Carregando />;
  if (erro) return <MensagemErro mensagem={erro} />;
  if (!oficina) {
    return (
      <EstadoVazio mensagem="Oficina não encontrada. Verifique se o endereço está correto." />
    );
  }

  const contagem = oficina.matriculasPorStatus;
  const ativas =
    contagem?.ATIVA ??
    contagem?.ativas ??
    oficina.matriculas?.filter((m) => m.status === "ATIVA").length ??
    0;
  const pausadas =
    contagem?.PAUSADA ??
    contagem?.pausadas ??
    oficina.matriculas?.filter((m) => m.status === "PAUSADA").length ??
    0;
  const encerradas =
    contagem?.ENCERRADA ??
    contagem?.encerradas ??
    oficina.matriculas?.filter((m) => m.status === "ENCERRADA").length ??
    0;

  const professores = oficina.professores ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/oficinas"
            className="text-rotulo font-medium text-primaria hover:underline"
          >
            ← Voltar para oficinas
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-titulo-pagina font-semibold text-texto-principal">
              {oficina.nome}
            </h1>
            <Badge variante={oficina.ativa ? "sucesso" : "neutro"}>
              {oficina.ativa ? "Ativa" : "Inativa"}
            </Badge>
          </div>
          {oficina.local && (
            <p className="text-corpo text-texto-secundario">Local: {oficina.local}</p>
          )}
        </div>
      </div>

      {oficina.descricao && (
        <Cartao>
          <h2 className="mb-1 text-titulo-cartao font-semibold text-texto-principal">
            Descrição
          </h2>
          <p className="text-corpo text-texto-secundario">{oficina.descricao}</p>
        </Cartao>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <CartaoMetrica titulo="Matrículas ativas" valor={ativas} cor="verde" />
        <CartaoMetrica titulo="Matrículas pausadas" valor={pausadas} cor="ambar" />
        <CartaoMetrica titulo="Matrículas encerradas" valor={encerradas} cor="coral" />
      </section>

      <Cartao>
        <h2 className="mb-3 text-titulo-cartao font-semibold text-texto-principal">
          Professores responsáveis
        </h2>

        {professores.length === 0 ? (
          <EstadoVazio mensagem="Nenhum professor vinculado. Os professores aparecem aqui conforme os horários cadastrados para esta oficina." />
        ) : (
          <ul className="divide-y divide-divisor">
            {professores.map((professor) => (
              <li key={professor.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-texto-principal">{professor.nome}</p>
                  {professor.email && (
                    <p className="text-rotulo text-texto-secundario">{professor.email}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Cartao>
    </div>
  );
}

export default function DetalheOficinaPage() {
  return (
    <Suspense fallback={<Carregando />}>
      <ConteudoDetalheOficina />
    </Suspense>
  );
}