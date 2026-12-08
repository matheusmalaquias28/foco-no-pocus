import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // permite abrir o servidor de dev por 127.0.0.1 (painel de preview)
  allowedDevOrigins: ["127.0.0.1"],
  experimental: {
    // imagens enviadas pelo painel /admin (já chegam comprimidas em WebP, mas com folga)
    serverActions: { bodySizeLimit: "20mb" },
  },
  turbopack: {
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
