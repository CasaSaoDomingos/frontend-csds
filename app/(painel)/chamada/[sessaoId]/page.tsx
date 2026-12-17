import { Suspense } from "react";
import { Carregando } from "@/components/ui/Carregando";
import { ChamadaSessaoClient } from "./ChamadaSessaoClient";

type ChamadaSessaoPageProps = {
  params: Promise<{ sessaoId: string }>;
};

async function ChamadaSessaoConteudo({ params }: ChamadaSessaoPageProps) {
  const { sessaoId } = await params;
  return <ChamadaSessaoClient sessaoId={sessaoId} />;
}

export default function ChamadaSessaoPage({ params }: ChamadaSessaoPageProps) {
  return (
    <Suspense fallback={<Carregando mensagem="Abrindo lista de chamada..." />}>
      <ChamadaSessaoConteudo params={params} />
    </Suspense>
  );
}
