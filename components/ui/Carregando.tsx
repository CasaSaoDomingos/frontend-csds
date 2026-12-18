type CarregandoProps = {
  mensagem?: string;
};

/** Aviso de carregamento dentro de uma tela, com o mesmo anel da tela de carregamento do sistema. */
export function Carregando({ mensagem = "Carregando..." }: CarregandoProps) {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-3 rounded-cartao bg-superficie p-6 text-center text-corpo-sm text-texto-secundario shadow-suave"
    >
      <span
        aria-hidden
        className="size-5 shrink-0 animate-spin rounded-full border-2 border-azul-suave border-t-verde-vitalidade [animation-duration:1.1s] motion-reduce:animate-none"
      />
      {mensagem}
    </p>
  );
}
