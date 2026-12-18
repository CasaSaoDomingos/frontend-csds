import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // O painel só aparece depois que a sessão (token no navegador) é lida, então o
    // Next não consegue validar navegação instantânea nele e enche o console de erros.
    // Assim, só valida as telas que pedirem com `export const instant = true`.
    instantInsights: { validationLevel: "manual-warning" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
