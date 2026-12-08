import type { Metadata } from "next";
import { site } from "@/content";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

/** Imagem padrão da prévia ao compartilhar o link (WhatsApp, Instagram, Facebook). */
export const defaultOgImage = { url: "/img/og-equipe.jpg", width: 1200, height: 630, alt: "Equipe Foco no POCUS" };

/**
 * Prévia de compartilhamento de uma página.
 * No Next, o openGraph de uma página substitui o do layout inteiro, então cada página monta o seu
 * a partir daqui (senão perde nome do site, idioma e imagem).
 */
export function openGraph(page: {
  path: string;
  title: string;
  description: string;
  images?: OpenGraph["images"];
}): OpenGraph {
  return {
    type: "website",
    locale: "pt_BR",
    siteName: site.name,
    url: page.path,
    title: page.title,
    description: page.description,
    images: page.images ?? [defaultOgImage],
  };
}
