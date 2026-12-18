"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense } from "react";
import { CirclePause, UserCheck, UserX } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Carregando } from "@/components/ui/Carregando";
import { Cartao } from "@/components/ui/Cartao";
import { CartaoMetrica } from "@/components/ui/CartaoMetrica";
import { GradeDeCartoes } from "@/components/ui/GradeDeCartoes";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { MensagemErro } from "@/components/ui/MensagemErro";
import { useConsulta } from "@/hooks/useConsulta";
import { buscarOficina } from "@/services/oficinas";

function ConteudoDetalheOficina() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const {
    dados: oficina,
    erro,
    carregando,
  } = useConsulta(id ? ["oficina", id] : null, () => buscarOficina(id));

  if (carregando) return <Carregando />;
  if (erro) return <MensagemErro mensagem={erro} />;
  if (!oficina) {
    return (
      <EstadoVazio mensagem="Oficina não encontrada. Verifique se o endereço está correto." />
    );
  }

  const ativas = oficina.matriculas.ATIVA ?? 0;
  const pausadas = oficina.matriculas.PAUSADA ?? 0;
  const encerradas = oficina.matriculas.ENCERRADA ?? 0;
  const professores = oficina.professores;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/oficinas"
            className="text-corpo-sm font-medium text-primaria hover:underline"
          >
            ← Voltar para oficinas
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-titulo-pagina font-semibold text-texto">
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
          <h2 className="mb-1 text-titulo-cartao font-semibold text-texto">
            Descrição
          </h2>
          <p className="text-corpo text-texto-secundario">{oficina.descricao}</p>
        </Cartao>
      )}

      <GradeDeCartoes rotulo="Matrículas da oficina">
        <CartaoMetrica titulo="Matrículas ativas" valor={ativas} cor="verde" icone={<UserCheck size={20} aria-hidden />} />
        <CartaoMetrica titulo="Matrículas pausadas" valor={pausadas} cor="ambar" icone={<CirclePause size={20} aria-hidden />} />
        <CartaoMetrica titulo="Matrículas encerradas" valor={encerradas} cor="coral" icone={<UserX size={20} aria-hidden />} />
      </GradeDeCartoes>

      <Cartao>
        <h2 className="mb-3 text-titulo-cartao font-semibold text-texto">
          Professores responsáveis
        </h2>

        {professores.length === 0 ? (
          <EstadoVazio mensagem="Nenhum professor vinculado. Os professores aparecem aqui conforme os horários cadastrados para esta oficina." />
        ) : (
          <ul className="divide-y divide-divisor">
            {professores.map((professor) => (
              <li key={professor.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-texto">{professor.nome}</p>
                  {professor.email && (
                    <p className="text-corpo-sm text-texto-secundario">{professor.email}</p>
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