type CartaoMetricaProps = {
  titulo: string;
  valor: string | number;
  cor?: "verde" | "azul" | "ambar" | "coral";
};

const fundos = {
  verde: "bg-verde-suave text-primaria",
  azul: "bg-azul-suave text-secundaria",
  ambar: "bg-ambar-suave text-marrom-historico",
  coral: "bg-coral-suave text-perigo",
};

export function CartaoMetrica({
  titulo,
  valor,
  cor = "verde",
}: CartaoMetricaProps) {
  return (
    <div className="rounded-cartao bg-superficie p-6 shadow-suave">
      <p className="text-corpo-sm font-medium text-texto-secundario">{titulo}</p>
      <p className={`mt-2 inline-block rounded-botao px-2 py-1 text-kpi ${fundos[cor]}`}>
        {valor}
      </p>
    </div>
  );
}