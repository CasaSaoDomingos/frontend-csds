import { Suspense } from "react";
import { LoginDuasColunas } from "@/components/layout/LoginDuasColunas";
import { Carregando } from "@/components/ui/Carregando";
import { FormularioRedefinirSenha } from "./_components/FormularioRedefinirSenha";

/** Aberta pelo link do e-mail: /redefinir-senha?token=... */
export default function RedefinirSenhaPage() {
  return (
    <LoginDuasColunas>
      {/* useSearchParams precisa de Suspense. */}
      <Suspense fallback={<Carregando />}>
        <FormularioRedefinirSenha />
      </Suspense>
    </LoginDuasColunas>
  );
}
