/**
 * Conteúdo da LP de vendas com VSL (/vsl) do curso online Método POCUS Essencial.
 * Os textos ficam em src/data/vsl.json, que é editado pelo painel /admin.
 */
import raw from "./data/vsl.json";
import { youtubeId } from "./content";

export type BuyKitIcon = "card" | "shield" | "bolt" | "chat";

type VslContent = Omit<typeof raw, "buyKit"> & { buyKit: { icon: BuyKitIcon; text: string }[] };

const data = raw as VslContent;

export const {
  buyKit,
  hero,
  proofs,
  method,
  pains,
  wrongVsRight,
  forWho,
  offer,
  team,
  science,
  finalCta,
  faq: vslFaq,
  stickyBar,
} = data;

const c = data.config;

/** Configurações gerais da página (checkout, vídeo, preço). */
export const vsl = {
  checkoutUrl: c.checkoutUrl,
  youtubeId: youtubeId(c.youtubeId),
  methodName: c.methodName,
  price: { full: c.priceFull, installments: c.priceInstallments, note: c.priceNote },
};
