import { Suspense } from "react";
import { Carregando } from "@/components/ui/Carregando";
import { DetalheRelatoClient } from "./DetalheRelatoClient";

type DetalheRelatoPageProps = {
  params: Promise<{ id: string }>;
};

async function DetalheRelatoConteudo({ params }: DetalheRelatoPageProps) {
  const { id } = await params;
  return <DetalheRelatoClient relatoId={id} />;
}

export default function DetalheRelatoPage({ params }: DetalheRelatoPageProps) {
  return (
    <Suspense fallback={<Carregando mensagem="Carregando relato..." />}>
      <DetalheRelatoConteudo params={params} />
    </Suspense>
  );
}