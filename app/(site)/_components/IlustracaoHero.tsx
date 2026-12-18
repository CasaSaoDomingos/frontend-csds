/**
 * Ilustração provisória do hero, no lugar da "Foto das crianças nas oficinas" do Figma.
 * Trocar por uma foto das oficinas quando houver uma autorizada pelas famílias (LGPD).
 * As cores da marca vêm dos tokens (classes fill-/stroke-); só pele e cabelo usam cores
 * próprias, porque não são cores da interface.
 */
import type { ReactNode } from "react";

const PELES = ["#8d5a3b", "#c68a5e", "#5c3a24"] as const;
const CABELO = "#2a1a12";

type CriancaProps = {
  x: number;
  y: number;
  escala: number;
  pele: string;
  camisa: string;
  calca: string;
  /** Desenho dos braços e do que a criança segura (coordenadas a partir dos pés). */
  children: ReactNode;
  cabelo?: "curto" | "coques";
};

/** Criança sem rosto, no estilo plano. Os pés ficam em (0, 0) e a cabeça perto de y = -197. */
function Crianca({ x, y, escala, pele, camisa, calca, cabelo = "curto", children }: CriancaProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <ellipse cx="0" cy="0" rx="42" ry="7" className="fill-azul-institucional/10" />
      <rect x="-22" y="-62" width="17" height="58" rx="8" className={calca} />
      <rect x="5" y="-62" width="17" height="58" rx="8" className={calca} />
      <ellipse cx="-14" cy="-5" rx="13" ry="6" className="fill-azul-institucional" />
      <ellipse cx="14" cy="-5" rx="13" ry="6" className="fill-azul-institucional" />
      <rect x="-24" y="-80" width="48" height="32" rx="10" className={calca} />
      <rect x="-30" y="-140" width="60" height="76" rx="24" className={camisa} />
      <rect x="-7" y="-148" width="14" height="14" rx="4" fill={pele} />
      <circle cx="0" cy="-170" r="26" fill={pele} />
      {cabelo === "coques" && (
        <>
          <circle cx="-25" cy="-190" r="13" fill={CABELO} />
          <circle cx="25" cy="-190" r="13" fill={CABELO} />
        </>
      )}
      <path d="M-27 -168 A27 27 0 0 1 27 -168 C18 -182 -18 -182 -27 -168 Z" fill={CABELO} />
      {children}
    </g>
  );
}

/** Braço com manga da cor da camisa e a mão na ponta. */
function Braco({ d, mao, camisa, pele }: { d: string; mao: [number, number]; camisa: string; pele: string }) {
  return (
    <>
      <path d={d} fill="none" strokeWidth="14" strokeLinecap="round" className={camisa} />
      <circle cx={mao[0]} cy={mao[1]} r="7.5" fill={pele} />
    </>
  );
}

function Nota({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} className="fill-azul-sereno stroke-azul-sereno">
      <ellipse cx="0" cy="0" rx="9" ry="7" transform="rotate(-20)" stroke="none" />
      <path d="M8 -2 V-36 Q20 -30 18 -16" fill="none" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

function Estrela({ x, y, r }: { x: number; y: number; r: number }) {
  const pontos = Array.from({ length: 10 }, (_, i) => {
    const raio = i % 2 === 0 ? r : r * 0.45;
    const angulo = -Math.PI / 2 + (i * Math.PI) / 5;
    return `${(x + raio * Math.cos(angulo)).toFixed(1)},${(y + raio * Math.sin(angulo)).toFixed(1)}`;
  }).join(" ");
  return <polygon points={pontos} className="fill-ambar-atencao" />;
}

export function IlustracaoHero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="ilustracao-hero-titulo"
      className={`block h-auto w-full ${className}`}
    >
      <title id="ilustracao-hero-titulo">
        Ilustração de crianças nas oficinas: uma lendo, uma pintando um arco-íris e uma brincando com bola
      </title>

      {/* Fundo, círculos e arco-íris */}
      <rect width="560" height="440" className="fill-azul-suave" />
      <circle cx="56" cy="44" r="92" className="fill-superficie/45" />
      <circle cx="520" cy="410" r="120" className="fill-verde-vitalidade/12" />
      <g fill="none" strokeWidth="22" strokeLinecap="round">
        <path d="M80 360 A200 200 0 0 1 480 360" className="stroke-ambar-atencao/55" />
        <path d="M104 360 A176 176 0 0 1 456 360" className="stroke-verde-vitalidade/55" />
        <path d="M128 360 A152 152 0 0 1 432 360" className="stroke-azul-sereno/40" />
      </g>
      <path d="M0 350 C140 322 420 322 560 350 V440 H0 Z" className="fill-verde-suave" />

      {/* Leitura */}
      <Crianca x={160} y={392} escala={0.95} pele={PELES[0]} camisa="fill-verde-esperanca" calca="fill-azul-sereno" cabelo="coques">
        <Braco d="M-26 -128 Q-44 -104 -34 -102" mao={[-34, -102]} camisa="stroke-verde-esperanca" pele={PELES[0]} />
        <Braco d="M26 -128 Q44 -104 34 -102" mao={[34, -102]} camisa="stroke-verde-esperanca" pele={PELES[0]} />
        <path d="M-42 -118 L0 -112 L42 -118 L42 -86 L0 -80 L-42 -86 Z" className="fill-azul-sereno" />
        <path d="M-37 -120 Q-18 -124 0 -115 V-86 Q-18 -94 -37 -90 Z" className="fill-superficie" />
        <path d="M37 -120 Q18 -124 0 -115 V-86 Q18 -94 37 -90 Z" className="fill-superficie" />
        <path d="M-30 -110 Q-17 -112 -7 -107 M-30 -101 Q-17 -103 -7 -98 M7 -107 Q17 -112 30 -110 M7 -98 Q17 -103 30 -101" fill="none" strokeWidth="2" className="stroke-divisor" />
        <circle cx="-38" cy="-104" r="7.5" fill={PELES[0]} />
        <circle cx="38" cy="-104" r="7.5" fill={PELES[0]} />
      </Crianca>

      {/* Pintura */}
      <Crianca x={285} y={402} escala={1.1} pele={PELES[1]} camisa="fill-azul-sereno" calca="fill-azul-institucional">
        <Braco d="M-26 -128 Q-42 -104 -36 -80" mao={[-36, -80]} camisa="stroke-azul-sereno" pele={PELES[1]} />
        <ellipse cx="-48" cy="-76" rx="20" ry="13" className="fill-superficie" />
        <circle cx="-58" cy="-78" r="3.5" className="fill-magenta-cultural" />
        <circle cx="-48" cy="-84" r="3.5" className="fill-ambar-atencao" />
        <circle cx="-38" cy="-79" r="3.5" className="fill-verde-vitalidade" />
        <path d="M26 -128 Q48 -146 50 -170" fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-azul-sereno" />
        <path d="M50 -172 L64 -206" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-marrom-historico" />
        <ellipse cx="66" cy="-212" rx="5" ry="9" transform="rotate(22 66 -212)" className="fill-magenta-cultural" />
        <circle cx="50" cy="-170" r="7.5" fill={PELES[1]} />
      </Crianca>

      {/* Esporte */}
      <Crianca x={405} y={392} escala={1} pele={PELES[2]} camisa="fill-ambar-atencao" calca="fill-azul-sereno">
        <Braco d="M-26 -128 Q-40 -104 -34 -80" mao={[-34, -80]} camisa="stroke-ambar-atencao" pele={PELES[2]} />
        <Braco d="M26 -128 Q46 -146 44 -176" mao={[44, -178]} camisa="stroke-ambar-atencao" pele={PELES[2]} />
        <circle cx="46" cy="-19" r="19" className="fill-coral-alerta" />
        <path d="M46 -38 V0 M27 -19 H65 M33 -33 Q46 -19 33 -5 M59 -33 Q46 -19 59 -5" fill="none" strokeWidth="2" className="stroke-superficie/70" />
      </Crianca>

      {/* Notas, estrelas e brilhos */}
      <Nota x={96} y={172} />
      <Nota x={126} y={130} />
      <Estrela x={474} y={132} r={16} />
      <Estrela x={60} y={286} r={9} />
      <circle cx="226" cy="116" r="5" className="fill-magenta-cultural/70" />
      <circle cx="500" cy="214" r="6" className="fill-azul-sereno/50" />
      <circle cx="372" cy="98" r="4" className="fill-verde-esperanca/70" />
    </svg>
  );
}
