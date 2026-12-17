import { LoginDuasColunas } from "./_components/PainelInstitucional";
import { FormularioLogin } from "./_components/FormularioLogin";

/** Página de login: composição visual, sem mudar as regras da sessão. */
export default function LoginPage() {
  return (
    <LoginDuasColunas>
      <FormularioLogin />
    </LoginDuasColunas>
  );
}
