import Image from "next/image";
import { proof } from "@/content";
import { Reveal } from "../Reveal";
import { Rich, SectionTitle } from "../ui";

type Shot = { image: string; alt: string; w: number; h: number };

const filled = (list: Shot[]) => list.filter((s) => s.image.trim());

function Shots({ items, cols }: { items: Shot[]; cols: string }) {
  return (
    <ul className={`grid items-start gap-4 sm:gap-6 ${cols}`}>
      {items.map((s, i) => (
        <Reveal as="li" key={s.image + i} delay={Math.min(i, 3) * 90}>
          <Image
            src={s.image}
            alt={s.alt}
            width={s.w || 1080}
            height={s.h || 1080}
            sizes="(min-width: 1024px) 400px, 90vw"
            className="h-auto w-full rounded-2xl bg-white shadow-[0_24px_48px_-32px_rgb(0_0_0/0.45)] ring-1 ring-black/5"
          />
        </Reveal>
      ))}
    </ul>
  );
}

/**
 * Prova social (bloco 5): prints da pesquisa de satisfação (gráficos e comentários)
 * e fotos das turmas com legenda. Cada parte só aparece quando tem imagem no painel.
 */
export function Proof() {
  const charts = filled(proof.charts);
  const comments = filled(proof.comments);
  const gallery = proof.gallery.filter((g) => g.image.trim());
  const hasSurvey = charts.length + comments.length > 0;
  if (!hasSurvey && !gallery.length) return null;

  return (
    <section id="pesquisa" className="pb-20 lg:pb-28">
      {hasSurvey && (
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="text-center">
            <SectionTitle className="mx-auto max-w-3xl">
              <Rich text={proof.title} />
            </SectionTitle>
            {proof.subtitle && (
              <p className="mx-auto mt-5 max-w-2xl leading-relaxed text-muted">
                <Rich text={proof.subtitle} strong="bold" />
              </p>
            )}
          </Reveal>
          {!!charts.length && (
            <div className="mt-12">
              <Shots items={charts} cols={charts.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : "mx-auto max-w-2xl"} />
            </div>
          )}
          {!!comments.length && (
            <div className="mt-6 sm:mt-8">
              <Shots items={comments} cols={comments.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : "mx-auto max-w-xl"} />
            </div>
          )}
        </div>
      )}

      {!!gallery.length && (
        <div className={hasSurvey ? "mt-16 lg:mt-24" : ""}>
          {proof.galleryTitle && (
            <Reveal>
              <h3 className="px-5 text-center font-display text-3xl tracking-tight sm:text-4xl">
                <Rich text={proof.galleryTitle} />
              </h3>
            </Reveal>
          )}
          {/* faixa de fotos rolando continuamente; para quando o mouse passa por cima */}
          <div className="group relative mt-10 overflow-hidden" aria-label="Fotos das turmas anteriores">
            <ul className="flex w-max animate-marquee gap-3 group-hover:[animation-play-state:paused]">
              {[...gallery, ...gallery].map((g, i) => {
                const copy = i >= gallery.length;
                return (
                  <li key={i} aria-hidden={copy} className="shrink-0">
                    <figure className="relative overflow-hidden rounded-xl">
                      <Image
                        src={g.image}
                        alt={copy ? "" : g.alt}
                        width={441}
                        height={313}
                        sizes="320px"
                        className="h-44 w-auto object-cover sm:h-56"
                      />
                      {g.caption && (
                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-deep/85 to-transparent px-4 pb-3 pt-10 text-sm font-medium text-white">
                          {g.caption}
                        </figcaption>
                      )}
                    </figure>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
