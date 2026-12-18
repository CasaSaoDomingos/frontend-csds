"use client";

import { useConsulta } from "@/hooks/useConsulta";
import { buscarDashboard } from "@/services/dashboard";
import { PainelProfessor } from "./_components/PainelProfessor";
import { PainelCoordenacao } from "./_components/PainelCoordenacao";
import { Carregando } from "@/components/ui/Carregando";
import { MensagemErro } from "@/components/ui/MensagemErro";

export default function Painel() {
  const { dados, erro, carregando } = useConsulta("dashboard", buscarDashboard);
  return (
    <section className="grid gap-6">
      <h1 className="text-titulo-pagina">Painel gerencial</h1>
      {carregando ? <Carregando /> : erro ? <MensagemErro mensagem={erro} /> : !dados ? (
        <p>Sem dados.</p>
      ) : dados.perfil === "PROFESSOR" ? (
        <PainelProfessor dados={dados} />
      ) : (
        <PainelCoordenacao dados={dados} />
      )}
    </section>
  );
}
