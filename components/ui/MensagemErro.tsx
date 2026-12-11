type MensagemErroProps = {
  mensagem: string;
};

export function MensagemErro({ mensagem }: MensagemErroProps) {
  return (
    <p
      role="alert"
      className="rounded-cartao bg-coral-suave p-4 text-corpo-sm font-medium text-perigo"
    >
      {mensagem}
    </p>
  );
}
