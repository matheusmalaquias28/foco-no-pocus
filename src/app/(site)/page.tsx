import { classes, faq, site } from "@/content";
import { Hero } from "@/components/sections/Hero";
import { VideoSection } from "@/components/sections/VideoSection";
import { Pains } from "@/components/sections/Pains";
import { Audience } from "@/components/sections/Audience";
import { Program } from "@/components/sections/Program";
import { Comparison } from "@/components/sections/Comparison";
import { WhyUs } from "@/components/sections/WhyUs";
import { Testimonials } from "@/components/sections/Testimonials";
import { Results } from "@/components/sections/Results";
import { OnlineCourse } from "@/components/sections/OnlineCourse";
import { Highlights } from "@/components/sections/Highlights";
import { Experts } from "@/components/sections/Experts";
import { Offer } from "@/components/sections/Offer";
import { Faq } from "@/components/sections/Faq";
import { Proof } from "@/components/sections/Proof";
import { EnrollForm } from "@/components/sections/EnrollForm";

const faqText = (f: (typeof faq.items)[number]) => [f.intro, ...(f.list ?? []), f.outro].filter(Boolean).join(" ");

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": `${site.url}/#organizacao`,
    name: site.name,
    url: site.url,
    logo: `${site.url}/icon.png`,
    image: `${site.url}/img/og-equipe.jpg`,
    description: site.description,
    email: site.email,
    telephone: `+${site.phoneE164}`,
    address: { "@type": "PostalAddress", addressLocality: "Rio de Janeiro", addressRegion: "RJ", addressCountry: "BR" },
    sameAs: [site.instagram],
  },
  {
    "@context": "https://schema.org",
    "@type": "Course",
    name: "Foco no POCUS: Ultrassom à Beira do Leito e Acesso Vascular Guiado",
    description: site.description,
    inLanguage: "pt-BR",
    provider: { "@type": "Organization", "@id": `${site.url}/#organizacao`, name: site.name, url: site.url },
    hasCourseInstance: classes.map((c) => ({
      "@type": "CourseInstance",
      courseMode: "Onsite",
      startDate: c.dateISO,
      location: {
        "@type": "Place",
        name: c.venue || c.city,
        address: { "@type": "PostalAddress", addressLocality: c.city, addressRegion: "RJ", addressCountry: "BR" },
      },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: faqText(f) },
    })),
  },
];

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <VideoSection />
      <Pains />
      {/* bloco 3: o dia (subiu; antes ficava abaixo do "Para quem é") */}
      <Program />
      <Comparison />
      <WhyUs />
      {/* bloco 5: prova (vídeos, pesquisa de satisfação e fotos das turmas) */}
      <Testimonials />
      <Proof />
      <Results />
      <Highlights />
      <Experts />
      {/* bloco 9: para quem é, perto da decisão */}
      <Audience />
      {/* bloco 10: próximas turmas e local */}
      <Offer />
      {/* bloco 11: formulário de inscrição (todos os "Quero me inscrever" levam até aqui) */}
      <EnrollForm />
      <OnlineCourse />
      <Faq />
    </>
  );
}
