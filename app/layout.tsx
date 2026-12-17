import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SessaoProvider } from "@/contexts/SessaoContext";
import { ProvedorCache } from "@/components/providers/ProvedorCache";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  title: "Casa São Domingos Sávio",
  description: "Educação, fé e oportunidades para um futuro melhor.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${plusJakartaSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <SessaoProvider>
          <ProvedorCache>{children}</ProvedorCache>
        </SessaoProvider>
      </body>
    </html>
  );
}
