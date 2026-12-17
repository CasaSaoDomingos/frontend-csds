type CarregandoProps = {
  mensagem?: string;
};

export function Carregando({ mensagem = "Carregando..." }: CarregandoProps) {
  return (
    <p
      role="status"
      className="rounded-cartao bg-superficie p-6 text-center text-corpo-sm text-texto-secundario shadow-suave"
    >
      {mensagem}
    </p>
  );
}
