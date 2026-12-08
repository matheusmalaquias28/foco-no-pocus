import { filledTestimonials, testimonials } from "@/content";
import { Reveal } from "../Reveal";
import { Rich, SectionTitle } from "../ui";
import { VideoTestimonialCard } from "../VideoTestimonial";

/** Depoimentos em vídeo dos alunos do presencial. Espaços vazios no painel não aparecem no site. */
export function Testimonials() {
  const items = filledTestimonials(testimonials.items);
  const vertical = testimonials.videoFormat === "vertical";
  if (!items.length) return null;

  const width = vertical
    ? "w-[86%] sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1.334rem)]"
    : "w-[90%] sm:w-[calc(50%-0.75rem)]";

  return (
    <section id="depoimentos" className="overflow-hidden py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="text-center">
          <SectionTitle className="mx-auto max-w-4xl">
            <Rich text={testimonials.title} />
          </SectionTitle>
          {testimonials.subtitle && (
            <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-muted">
              <Rich text={testimonials.subtitle} strong="bold" />
            </p>
          )}
        </Reveal>

        {/* celular: desliza para o lado; tablet/desktop: grade centralizada */}
        <ul
          aria-label="Depoimentos de alunos"
          className="-mx-5 mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:gap-6 lg:gap-8 sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {items.map((t, i) => (
            <Reveal as="li" key={i} delay={Math.min(i, 3) * 90} className={`shrink-0 snap-center ${width}`}>
              <VideoTestimonialCard item={t} vertical={vertical} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
