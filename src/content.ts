/**
 * Conteúdo do site principal e da /links.
 * Os textos ficam em src/data/site.json, que é editado pelo painel /admin.
 * Este arquivo só dá tipos ao JSON e guarda as funções de apoio.
 */
import raw from "./data/site.json";

export type ClassStatus = "abertas" | "esgotado" | "agendado";
export type CourseClass = { city: string; dateISO: string; time: string; venue: string; status: ClassStatus };

/** Botão editável: `link` pode ser "whatsapp" (usa `message`), uma âncora (#programa), página (/contato) ou URL. */
export type ButtonContent = { text: string; link: string; message?: string };

export type FaqItem = { q: string; intro?: string; list?: string[]; outro?: string };

export type ReasonIcon = "presencial" | "mentoria" | "material" | "equipe";
export type HighlightVariant = "dark" | "red" | "navy";
export type LinkItemKind = "agenda" | "form" | "link";
export type LinkItemIcon = "calendar" | "monitor" | "globe" | "list" | "whatsapp";
export type VideoFormat = "vertical" | "horizontal";
/** `cover` é a capa própria do vídeo (opcional); sem ela aparece uma capa com as cores da marca, nunca a do YouTube. */
export type VideoTestimonial = { video: string; cover: string; quote: string; name: string; role: string };

type VideoTestimonials<T> = Omit<T, "videoFormat" | "items"> & { videoFormat: VideoFormat; items: VideoTestimonial[] };

type SiteContent = Omit<typeof raw, "classes" | "whyUs" | "highlights" | "links" | "faq" | "testimonials" | "results"> & {
  testimonials: VideoTestimonials<typeof raw.testimonials>;
  results: VideoTestimonials<typeof raw.results>;
  classes: CourseClass[];
  whyUs: Omit<typeof raw.whyUs, "reasons"> & { reasons: { icon: ReasonIcon; text: string }[] };
  highlights: (Omit<(typeof raw.highlights)[number], "variant"> & { variant: HighlightVariant })[];
  faq: Omit<typeof raw.faq, "items"> & { items: FaqItem[] };
  links: Omit<typeof raw.links, "items"> & {
    items: {
      kind: LinkItemKind;
      icon: LinkItemIcon;
      label: string;
      detail: string;
      href: string;
      message: string;
    }[];
  };
};

const data = raw as SiteContent;

export const {
  site,
  classes,
  nav,
  hero,
  video,
  pains,
  audience,
  program,
  comparison,
  whyUs,
  testimonials,
  results,
  highlights,
  experts,
  proof,
  offer,
  enrollForm,
  onlineCourse,
  faq,
  contact,
  footer,
  links: linksPage,
} = data;

export const classStatusLabel: Record<ClassStatus, string> = {
  abertas: "Inscrições abertas",
  esgotado: "Vagas esgotadas",
  agendado: "Inscrições em breve",
};

const meses = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** "2026-12-05" → "05 de dezembro" (sem depender de fuso horário). */
export function formatClassDate(dateISO: string, withYear = false) {
  const [y, m, d] = dateISO.split("-");
  return `${d} de ${meses[Number(m) - 1]}${withYear ? ` de ${y}` : ""}`;
}

/** "2026-12-05" → "05/12" */
export function shortClassDate(dateISO: string) {
  const [, m, d] = dateISO.split("-");
  return `${d}/${m}`;
}

/** Mensagem padrão de todos os botões que não têm uma mensagem específica. */
export const defaultWhatsappMessage = site.defaultWhatsappMessage;

/** Gera link do WhatsApp com mensagem pronta (ajuda a saber de qual botão veio o contato). */
export function whatsapp(message?: string) {
  return `https://wa.me/${site.phoneE164}?text=${encodeURIComponent(message || defaultWhatsappMessage)}`;
}

/** Aceita o código do vídeo ou qualquer link do YouTube (watch, youtu.be, shorts, embed). */
export function youtubeId(input: string) {
  const v = input.trim();
  const m = v.match(/(?:youtu\.be\/|v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/);
  return m ? m[1] : v;
}

/** Depoimento só aparece no site se tiver vídeo, frase ou nome (os espaços vazios ficam reservados no painel). */
export function filledTestimonials(items: VideoTestimonial[]) {
  return items.filter((t) => t.video.trim() || t.quote.trim() || t.name.trim());
}

/** Troca {nome}, {cidade}… pelos valores (textos do formulário editáveis no painel). */
export function fillTemplate(text: string, values: Record<string, string>) {
  return text.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);
}

/** Endereço final de um botão editável. */
export function buttonHref(button: ButtonContent) {
  const link = button.link.trim();
  if (!link || link.toLowerCase() === "whatsapp") return whatsapp(button.message);
  return link;
}
