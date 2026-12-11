import type { ReactNode } from "react";

type CartaoMetricaProps = {
  titulo: string;
  valor: string | number;
  icone?: ReactNode;
  cor?: "verde" | "azul" | "ambar" | "coral";
  variacao?: {
    texto: string;
    tendencia: "alta" | "queda" | "neutra";
  };
};

const fundosIcone = {
  verde: "bg-verde-suave text-primaria",
  azul: "bg-azul-suave text-secundaria",
  ambar: "bg-ambar-suave text-marrom-historico",
  coral: "bg-coral-suave text-perigo",
};

const tendencias = {
  alta: { seta: "↗", cor: "text-sucesso" },
  queda: { seta: "↘", cor: "text-perigo" },
  neutra: { seta: "", cor: "text-texto-secundario" },
};

export function CartaoMetrica({
  titulo,
  valor,
  icone,
  cor = "verde",
  variacao,
}: CartaoMetricaProps) {
  return (
    <div className="flex flex-col gap-3 rounded-cartao bg-superficie p-6 shadow-suave">
      <div className="flex items-center gap-3">
        {icone && (
          <span
            className={`flex size-9 items-center justify-center rounded-botao ${fundosIcone[cor]}`}
          >
            {icone}
          </span>
        )}
        <p className="text-corpo-sm font-medium text-texto-secundario">{titulo}</p>
      </div>
      <p className="text-kpi text-texto">{valor}</p>
      {variacao && (
        <p className={`text-corpo-sm font-medium ${tendencias[variacao.tendencia].cor}`}>
          {tendencias[variacao.tendencia].seta} {variacao.texto}
        </p>
      )}
    </div>
  );
}
