import { buttonHref, filledTestimonials, results } from "@/content";
import { Reveal } from "../Reveal";
import { ButtonLink, Rich, SectionTitle } from "../ui";
import { VideoTestimonialCard } from "../VideoTestimonial";

/** Resultados depois do curso: médicos que levaram o POCUS para a prática. */
export function Results() {
  const items = filledTestimonials(results.items);
  const vertical = results.videoFormat === "vertical";
  if (!items.length) return null;

  return (
    <section id="resultados" className="bg-surface py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal className="text-center">
          <SectionTitle className="mx-auto max-w-3xl">
            <Rich text={results.title} />
          </SectionTitle>
          {results.subtitle && (
            <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-muted">
              <Rich text={results.subtitle} strong="bold" />
            </p>
          )}
        </Reveal>

        {/* um depoimento por linha, vídeo grande ao lado da frase (alternando o lado) */}
        <ul className="mx-auto mt-12 grid max-w-5xl gap-8 lg:gap-10">
          {items.map((t, i) => (
            <Reveal as="li" key={i} delay={100}>
              <VideoTestimonialCard item={t} vertical={vertical} tone="light" size="lg" flip={i % 2 === 1} />
            </Reveal>
          ))}
        </ul>

        {results.button.text && (
          <Reveal className="mt-12 text-center">
            <ButtonLink href={buttonHref(results.button)} className="w-full sm:w-auto sm:px-16">
              {results.button.text}
            </ButtonLink>
          </Reveal>
        )}
      </div>
    </section>
  );
}
