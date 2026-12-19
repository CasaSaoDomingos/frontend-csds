"use client";

import { useRef, useState, type MouseEvent, type PointerEvent, type WheelEvent } from "react";

/** Quanto arrastar (px) para trocar de semana. */
const LIMIAR = 80;
/** Movimento mínimo (px) para decidir se é arraste para o lado ou rolagem da página. */
const FOLGA = 8;
/** Rolagem lateral do touchpad que troca de semana. */
const LIMIAR_RODA = 120;
/** Depois de trocar pelo touchpad, ignora o resto do gesto (a inércia) até ele parar por este tempo. */
const PAUSA_RODA = 250;

/**
 * Trocar de semana arrastando o calendário para os lados: com o mouse pressionado, com o dedo
 * (celular) ou com dois dedos no touchpad. Para a esquerda vai para a próxima semana; para a
 * direita, para a anterior. Enquanto arrasta, `deslocamento` diz quanto o calendário andou.
 */
export function useArrastarSemana(aoAnterior: () => void, aoProxima: () => void) {
  const inicio = useRef<{ x: number; y: number; id: number } | null>(null);
  const arrastando = useRef(false);
  // O clique que o navegador dispara ao soltar o mouse depois de um arraste não deve abrir nada.
  const ignorarClique = useRef(false);
  const roda = useRef({ acumulado: 0, travadoAte: 0 });
  const [deslocamento, setDeslocamento] = useState(0);

  function aoPressionar(evento: PointerEvent<HTMLElement>) {
    if (evento.button !== 0) return;
    // Campos e listas de escolha continuam funcionando normalmente.
    if ((evento.target as HTMLElement).closest("input, select, textarea, [data-sem-arrastar]")) return;
    inicio.current = { x: evento.clientX, y: evento.clientY, id: evento.pointerId };
    arrastando.current = false;
  }

  function aoMover(evento: PointerEvent<HTMLElement>) {
    const comeco = inicio.current;
    if (!comeco || comeco.id !== evento.pointerId) return;
    const dx = evento.clientX - comeco.x;
    const dy = evento.clientY - comeco.y;
    if (!arrastando.current) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < FOLGA) return;
      // Mais para cima/baixo do que para o lado: é rolagem da página, não troca de semana.
      if (Math.abs(dy) >= Math.abs(dx)) {
        inicio.current = null;
        return;
      }
      arrastando.current = true;
      evento.currentTarget.setPointerCapture(evento.pointerId);
      window.getSelection()?.removeAllRanges();
    }
    setDeslocamento(dx);
  }

  function aoSoltar(evento: PointerEvent<HTMLElement>) {
    const comeco = inicio.current;
    inicio.current = null;
    if (!comeco || !arrastando.current) return;
    arrastando.current = false;
    ignorarClique.current = true;
    setTimeout(() => (ignorarClique.current = false), 0);
    const dx = evento.clientX - comeco.x;
    setDeslocamento(0);
    if (dx <= -LIMIAR) aoProxima();
    else if (dx >= LIMIAR) aoAnterior();
  }

  function aoInterromper() {
    inicio.current = null;
    arrastando.current = false;
    setDeslocamento(0);
  }

  function aoClicar(evento: MouseEvent<HTMLElement>) {
    if (!ignorarClique.current) return;
    evento.preventDefault();
    evento.stopPropagation();
  }

  function aoRolar(evento: WheelEvent<HTMLElement>) {
    // Rolagem para cima/baixo continua rolando a página.
    if (Math.abs(evento.deltaX) <= Math.abs(evento.deltaY)) return;
    if ((evento.target as HTMLElement).closest("[data-sem-arrastar]")) return;
    const agora = Date.now();
    const estado = roda.current;
    if (agora < estado.travadoAte) {
      estado.travadoAte = agora + PAUSA_RODA;
      return;
    }
    estado.acumulado += evento.deltaX;
    if (Math.abs(estado.acumulado) < LIMIAR_RODA) return;
    if (estado.acumulado > 0) aoProxima();
    else aoAnterior();
    estado.acumulado = 0;
    estado.travadoAte = agora + PAUSA_RODA;
  }

  return {
    deslocamento,
    arrastando: deslocamento !== 0,
    eventos: {
      onPointerDown: aoPressionar,
      onPointerMove: aoMover,
      onPointerUp: aoSoltar,
      onPointerCancel: aoInterromper,
      onClickCapture: aoClicar,
      onWheel: aoRolar,
    },
  };
}
