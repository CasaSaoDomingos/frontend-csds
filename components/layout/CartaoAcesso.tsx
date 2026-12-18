import type { ReactNode } from "react";

/** Cartão branco das telas de acesso (login e recuperação de senha). */
export function CartaoAcesso({ titulo, subtitulo, children }: { titulo: string; subtitulo?: string; children: ReactNode }) {
  return (
    <div className="flex w-full max-w-110 flex-col gap-6 rounded-cartao bg-superficie p-10 shadow-suave">
      <div className="flex flex-col gap-2">
        <h2 className="text-titulo-pagina text-texto">{titulo}</h2>
        {subtitulo && <p className="text-corpo text-texto-secundario">{subtitulo}</p>}
      </div>
      {children}
    </div>
  );
}
