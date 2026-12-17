type EstrelasProps = {
  valor: number | null;
  /** Sem aoMudar, as estrelas só mostram o valor (modo leitura). */
  aoMudar?: (valor: number) => void;
  desabilitado?: boolean;
};

const NOTAS = [1, 2, 3, 4, 5];

export function Estrelas({
  valor,
  aoMudar,
  desabilitado = false,
}: EstrelasProps) {
  if (!aoMudar) {
    return (
      <span
        aria-label={valor ? `${valor} de 5 estrelas` : "Sem avaliação"}
        className="text-aviso"
      >
        {NOTAS.map((nota) => (
          <span
            key={nota}
            aria-hidden="true"
            className={valor && nota <= valor ? "" : "text-divisor"}
          >
            ★
          </span>
        ))}
      </span>
    );
  }

  return (
    <div role="radiogroup" aria-label="Comportamento" className="flex gap-1">
      {NOTAS.map((nota) => (
        <button
          key={nota}
          type="button"
          role="radio"
          aria-checked={valor === nota}
          aria-label={`${nota} ${nota === 1 ? "estrela" : "estrelas"}`}
          disabled={desabilitado}
          onClick={() => aoMudar(nota)}
          className={`text-titulo-cartao leading-none disabled:opacity-40 ${
            valor && nota <= valor ? "text-aviso" : "text-divisor"
          }`}
        >
          ★
        </button>
      ))}
    </div>
  );
}
