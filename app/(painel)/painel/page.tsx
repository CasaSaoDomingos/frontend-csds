"use client";

/** Carrega o dashboard e seleciona a apresentação conforme o perfil. */
import { useConsulta24 } from "@/hooks/useConsulta24";
import { buscarDashboard } from "@/services/dashboard";
import { PainelProfessor } from "./_components/PainelProfessor";
import { PainelCoordenacao } from "./_components/PainelCoordenacao";
export default function Painel() {
    // Consulta os dados e acompanha os estados de carregamento e erro.
    const { dados, erro, carregando } = useConsulta24(buscarDashboard);
    return <>
      <h1 className="text-titulo-pagina">Painel gerencial</h1>
      {carregando ? <p>Carregando...</p> : erro ? <p role="alert">
        {erro}
      </p> : dados ? dados.perfil === "PROFESSOR" ? <PainelProfessor dados={dados}/> : <PainelCoordenacao dados={dados}/> : <p>Sem dados.</p>}
    </>;
}
