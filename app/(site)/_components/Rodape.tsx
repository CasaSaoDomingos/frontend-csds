import Image from "next/image";
import { INSTITUICAO } from "@/constants/institucional";

export function Rodape() {
  return (
    <footer className="bg-azul-institucional text-superficie">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 md:grid-cols-3">
        <div>
          <div className="inline-block rounded-cartao bg-superficie p-3">
            <Image src="/logo-casa-sao-domingos-savio.png" alt="Logo da Casa São Domingos Sávio" width={160} height={110} className="h-auto w-40 object-contain" />
          </div>
          <p className="mt-4 text-corpo-sm">{INSTITUICAO.chamada}</p>
        </div>
        <div>
          <h2 className="text-titulo-cartao">Contato</h2>
          <address className="mt-4 not-italic text-corpo-sm leading-7">
            <p>{INSTITUICAO.endereco}</p>
            <a className="underline-offset-4 hover:underline" href={INSTITUICAO.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp: {INSTITUICAO.telefone}</a>
            <p>CNPJ: {INSTITUICAO.cnpj}</p>
          </address>
        </div>
        <div>
          <h2 className="text-titulo-cartao">Redes sociais</h2>
          <a className="mt-4 inline-block rounded-botao border border-superficie px-5 py-3 text-corpo-sm hover:bg-azul-sereno" href={INSTITUICAO.instagram} target="_blank" rel="noopener noreferrer">Instagram da Casa</a>
        </div>
      </div>
      <div className="border-t border-superficie/20 px-6 py-5 text-center text-corpo-sm">© 2026 Casa São Domingos Sávio</div>
    </footer>
  );
}
