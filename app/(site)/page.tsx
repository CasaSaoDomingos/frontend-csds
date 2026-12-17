import { Suspense } from "react";
import { SecaoHero } from "./_components/SecaoHero";
import { SecaoQuemSomos } from "./_components/SecaoQuemSomos";
import { SecaoNumeros } from "./_components/SecaoNumeros";
import { SecaoOficinas } from "./_components/SecaoOficinas";
import { SecaoComoAjudar } from "./_components/SecaoComoAjudar";

/** Página pública: somente composição das seções. */
export default function InicioPage() {
  return (
    <>
      <SecaoHero />
      <Suspense fallback={null}><SecaoNumeros /></Suspense>
      <SecaoQuemSomos />
      <SecaoOficinas />
      <SecaoComoAjudar />
    </>
  );
}
