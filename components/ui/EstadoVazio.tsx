type EstadoVazioProps = {
  mensagem: string;
};

export function EstadoVazio({ mensagem }: EstadoVazioProps) {
  return (
    <p className="rounded-cartao bg-superficie p-6 text-center text-corpo-sm text-texto-secundario shadow-suave">
      {mensagem}
    </p>
  );
}