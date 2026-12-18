import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ARQUIVO_EMBLEMA } from "@/components/layout/Logo";
import { SwrProvider } from "@/components/providers/SwrProvider";
import { SessaoProvider } from "@/contexts/SessaoContext";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  title: "Casa São Domingos Sávio",
  description: "Educação, fé e oportunidades para um futuro melhor.",
  // O emblema da Casa aparece na aba do navegador em todas as páginas.
  icons: { icon: { url: ARQUIVO_EMBLEMA, type: "image/png" } },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      // Com a rolagem suave do site, o Next a desliga durante a troca de página (Next 16).
      data-scroll-behavior="smooth"
      className={`${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SwrProvider>
          {/* Disponibiliza a sessão do usuário para todas as páginas. */}
          <SessaoProvider>{children}</SessaoProvider>
        </SwrProvider>
      </body>
    </html>
  );
}