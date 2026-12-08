import type { ContentFile } from "@/lib/admin/storage";

/** Seções que aparecem no menu do painel. `key` é a chave de topo no JSON. */
export type SectionDef = {
  id: string;
  file: ContentFile;
  key: string;
  label: string;
  /** Página do site onde a seção aparece (botão "Ver no site"). */
  view?: string;
  /** Opções do campo "Ícone" nesta seção. */
  icons?: Record<string, string>;
  note?: string;
};

export const sectionGroups: { title: string; sections: SectionDef[] }[] = [
  {
    title: "Geral",
    sections: [
      {
        id: "classes",
        file: "site",
        key: "classes",
        label: "Agenda de turmas",
        view: "/#inscricao",
        note: "Turmas com data passada somem sozinhas do site. Aparecem no topo, na seção de inscrição, no rodapé e na /links.",
      },
      { id: "site", file: "site", key: "site", label: "Contato e informações", view: "/contato" },
      { id: "nav", file: "site", key: "nav", label: "Menu do topo", view: "/" },
      { id: "footer", file: "site", key: "footer", label: "Rodapé", view: "/" },
    ],
  },
  {
    title: "Site principal",
    sections: [
      { id: "hero", file: "site", key: "hero", label: "Topo (primeira dobra)", view: "/" },
      { id: "video", file: "site", key: "video", label: "Vídeo", view: "/#sobre" },
      { id: "pains", file: "site", key: "pains", label: "Chega de insegurança", view: "/" },
      { id: "audience", file: "site", key: "audience", label: "Para quem é + galeria", view: "/#para-quem" },
      { id: "program", file: "site", key: "program", label: "Programa do curso", view: "/#programa" },
      { id: "comparison", file: "site", key: "comparison", label: "Comparação", view: "/#beneficios" },
      {
        id: "whyUs",
        file: "site",
        key: "whyUs",
        label: "Por que escolher",
        view: "/#beneficios",
        icons: { presencial: "Prédio", mentoria: "Pessoas", material: "Livro", equipe: "Troféu" },
      },
      {
        id: "testimonials",
        file: "site",
        key: "testimonials",
        label: "Depoimentos (vídeos)",
        view: "/#depoimentos",
        note: "Depoimentos vazios não aparecem no site: preencha um espaço livre ou use “+ Adicionar”. Os vídeos precisam estar no YouTube (pode ser não listado).",
      },
      {
        id: "results",
        file: "site",
        key: "results",
        label: "Resultados após o curso",
        view: "/#resultados",
        note: "Vídeo é opcional: sem link, o card mostra só a frase.",
      },
      { id: "highlights", file: "site", key: "highlights", label: "Blocos de destaque", view: "/" },
      { id: "experts", file: "site", key: "experts", label: "Especialistas", view: "/#especialistas" },
      { id: "offer", file: "site", key: "offer", label: "Inscrição (vagas limitadas)", view: "/#inscricao" },
      { id: "onlineCourse", file: "site", key: "onlineCourse", label: "Curso online (chamada)", view: "/#curso-online" },
      { id: "faq", file: "site", key: "faq", label: "Perguntas frequentes", view: "/#faq" },
      { id: "contact", file: "site", key: "contact", label: "Página de contato", view: "/contato" },
    ],
  },
  {
    title: "Página de links (/links)",
    sections: [
      {
        id: "links",
        file: "site",
        key: "links",
        label: "Links da bio",
        view: "/links",
        icons: { calendar: "Calendário", monitor: "Tela", globe: "Site", list: "Lista", whatsapp: "WhatsApp" },
        note: "Tipo “Agenda” mostra as turmas automaticamente (os textos desse item são ignorados). “Formulário” abre um mini formulário que envia pelo WhatsApp.",
      },
    ],
  },
  {
    title: "Página de vendas (/vsl)",
    sections: [
      { id: "vsl.config", file: "vsl", key: "config", label: "Checkout, vídeo e preço", view: "/vsl" },
      {
        id: "vsl.buyKit",
        file: "vsl",
        key: "buyKit",
        label: "Itens abaixo do botão de compra",
        view: "/vsl",
        icons: { card: "Cartão", shield: "Escudo", bolt: "Raio", chat: "Conversa" },
      },
      { id: "vsl.hero", file: "vsl", key: "hero", label: "Topo e vídeo", view: "/vsl" },
      { id: "vsl.proofs", file: "vsl", key: "proofs", label: "Provas (depoimentos)", view: "/vsl#provas" },
      { id: "vsl.method", file: "vsl", key: "method", label: "O método", view: "/vsl#metodo" },
      { id: "vsl.pains", file: "vsl", key: "pains", label: "Dores", view: "/vsl" },
      { id: "vsl.wrongVsRight", file: "vsl", key: "wrongVsRight", label: "Jeito errado x certo", view: "/vsl" },
      { id: "vsl.forWho", file: "vsl", key: "forWho", label: "Para quem é / não é", view: "/vsl" },
      { id: "vsl.offer", file: "vsl", key: "offer", label: "Oferta e garantia", view: "/vsl#oferta" },
      { id: "vsl.team", file: "vsl", key: "team", label: "Equipe", view: "/vsl" },
      { id: "vsl.science", file: "vsl", key: "science", label: "Ciência", view: "/vsl" },
      { id: "vsl.finalCta", file: "vsl", key: "finalCta", label: "Chamada final", view: "/vsl" },
      { id: "vsl.faq", file: "vsl", key: "faq", label: "Perguntas frequentes", view: "/vsl#faq" },
      { id: "vsl.stickyBar", file: "vsl", key: "stickyBar", label: "Barra fixa (celular)", view: "/vsl" },
    ],
  },
];

export const allSections = sectionGroups.flatMap((g) => g.sections);

/** Nome amigável de cada campo. */
export const LABELS: Record<string, string> = {
  classes: "Turmas",
  nav: "Itens do menu",
  highlights: "Blocos",
  buyKit: "Itens",
  name: "Nome",
  quote: "Frase do depoimento",
  video: "Vídeo (link do YouTube)",
  videoFormat: "Formato dos vídeos",
  url: "Endereço do site",
  description: "Descrição (Google)",
  city: "Cidade / endereço",
  email: "E-mail",
  phoneDisplay: "Telefone (como aparece)",
  phoneE164: "WhatsApp (só números, com 55 + DDD)",
  instagram: "Link do Instagram",
  instagramHandle: "@ do Instagram",
  defaultWhatsappMessage: "Mensagem padrão do WhatsApp",
  dateISO: "Data",
  status: "Situação",
  href: "Link",
  label: "Texto",
  title: "Título",
  subtitle: "Subtítulo",
  text: "Texto",
  primaryButton: "Botão principal",
  secondaryButton: "Botão secundário",
  button: "Botão",
  helpButton: "Botão do WhatsApp",
  link: "Link do botão",
  message: "Mensagem do WhatsApp",
  image: "Imagem",
  imageAlt: "Descrição da imagem (acessibilidade)",
  alt: "Descrição da imagem",
  youtubeId: "Vídeo do YouTube (link ou código)",
  poster: "Capa do vídeo",
  items: "Itens",
  closing: "Frase de fechamento",
  gallery: "Galeria de fotos",
  days: "Dias",
  day: "Dia",
  schedule: "Horário",
  topics: "Tópicos",
  commonTitle: "Título (cursos comuns)",
  common: "Cursos comuns",
  oursBadge: "Etiqueta",
  oursTitle: "Título (nosso curso)",
  ours: "Nosso curso",
  reasons: "Motivos",
  icon: "Ícone",
  role: "Cargo / perfil",
  avatar: "Foto",
  rating: "Estrelas",
  variant: "Cor do bloco",
  photo: "Foto",
  main: "Principais títulos",
  more: "Mais informações (Ler mais)",
  agendaLabel: "Texto acima da agenda",
  helpText: "Texto de dúvidas",
  q: "Pergunta",
  intro: "Resposta (texto)",
  list: "Resposta (lista)",
  outro: "Resposta (texto final)",
  a: "Resposta",
  footerText: "Texto abaixo das perguntas",
  footerLinkText: "Texto do link",
  eyebrow: "Chamada pequena (acima do título)",
  copyright: "Texto de direitos",
  bio: "Bio",
  whatsappMessage: "Mensagem padrão do WhatsApp",
  kind: "Tipo",
  detail: "Texto menor",
  checkoutUrl: "Link do checkout (Hotmart)",
  methodName: "Nome do método",
  priceFull: "Preço à vista",
  priceInstallments: "Preço parcelado",
  priceNote: "Observação do preço",
  topBar: "Faixa do topo",
  videoCall: "Chamada abaixo do vídeo",
  bullets: "Tópicos do vídeo",
  buyLabel: "Texto do botão de compra",
  textItems: "Depoimentos em texto",
  steps: "Etapas",
  wrongHeader: "Cabeçalho (errado)",
  rightHeader: "Cabeçalho (certo)",
  wrong: "Jeito errado",
  right: "Jeito certo",
  yesTitle: "Título (é para você)",
  yes: "É para",
  noTitle: "Título (não é para)",
  no: "Não é para",
  deliverables: "Entregáveis",
  bonus: "Marcar como bônus",
  priceLabel: "Texto acima do preço",
  howItWorks: "Como funciona",
  secureNote: "Texto de compra segura",
  guaranteeTitle: "Título da garantia",
  guaranteeText: "Texto da garantia",
  paragraphs: "Parágrafos",
  supportText: "Texto do suporte",
  members: "Membros",
  linkText: "Texto do link final",
};

/** Ajuda curta abaixo de alguns campos. */
export const HELP: Record<string, string> = {
  link: "“whatsapp” abre o WhatsApp com a mensagem abaixo. Também aceita âncora (#programa), página (/contato) ou link completo (https://…).",
  href: "Ex.: /#programa, /contato, https://… ou “whatsapp”.",
  message: "Usada quando o link é “whatsapp”. Em branco = mensagem padrão.",
  phoneE164: "Ex.: 5522992691149. É o número que recebe as mensagens de todos os botões.",
  youtubeId: "Cole o link do YouTube ou só o código. Em branco = “vídeo em breve”.",
  checkoutUrl: "Todos os botões de compra da página levam para este link.",
  video: "Cole o link do vídeo no YouTube (vale Shorts e vídeo não listado). Em branco = sem vídeo.",
  videoFormat: "Em pé = gravado no celular (9:16). Deitado = formato tradicional (16:9).",
};

/** Campos de imagem (mostram miniatura + botão de enviar). */
export const IMAGE_KEYS = new Set(["image", "avatar", "photo", "poster"]);

/** Campos internos que não aparecem no painel. */
export const HIDDEN_KEYS = new Set(["w", "h", "url"]);

/** Campos que usam caixa de texto grande. */
export const LONG_KEYS = new Set([
  "title",
  "text",
  "subtitle",
  "description",
  "intro",
  "outro",
  "a",
  "closing",
  "helpText",
  "guaranteeText",
  "supportText",
  "message",
  "bio",
  "topBar",
  "defaultWhatsappMessage",
  "whatsappMessage",
  "quote",
]);

export const SELECT_OPTIONS: Record<string, Record<string, string>> = {
  status: { abertas: "Inscrições abertas", agendado: "Inscrições em breve", esgotado: "Vagas esgotadas" },
  variant: { dark: "Escuro", red: "Vermelho", navy: "Azul" },
  kind: { link: "Link", form: "Formulário (WhatsApp)", agenda: "Agenda (automática)" },
  videoFormat: { vertical: "Em pé (celular)", horizontal: "Deitado (16:9)" },
  rating: { "5": "★★★★★", "4": "★★★★", "3": "★★★", "2": "★★", "1": "★" },
};

export function labelFor(key: string) {
  return LABELS[key] ?? key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}
