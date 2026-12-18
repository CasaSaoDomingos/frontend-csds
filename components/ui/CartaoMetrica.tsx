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
    // Dentro de uma grade, o cartão ocupa 3 faixas (título, número, variação) compartilhadas com
    // os vizinhos da mesma linha (subgrid): os números ficam alinhados mesmo se um título quebrar
    // a linha ou só um cartão tiver variação. Fora de uma grade, vira uma coluna simples.
    <div className="@container row-span-3 grid grid-rows-subgrid content-start gap-3 rounded-cartao bg-superficie p-4 shadow-suave sm:p-6">
      {/* Em cartão estreito (celular), o ícone vai para cima do título para o texto não ficar espremido. */}
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
        {icone && (
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-full ${fundosIcone[cor]}`}
          >
            {icone}
          </span>
        )}
        <p className="text-corpo-sm font-medium text-texto-secundario">{titulo}</p>
      </div>
      {/* Mesmo tamanho do token --text-kpi, mas encolhe com a largura do cartão (cqi) para "25,80 kg" não quebrar. */}
      <p className="text-[length:min(var(--text-kpi),20cqi)] leading-[1.1] font-extrabold text-texto">{valor}</p>
      {variacao && (
        <p className={`text-corpo-sm font-medium ${tendencias[variacao.tendencia].cor}`}>
          {tendencias[variacao.tendencia].seta} {variacao.texto}
        </p>
      )}
    </div>
  );
}
