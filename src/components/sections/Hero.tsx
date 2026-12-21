import Image from "next/image";
import { buttonHref, hero } from "@/content";
import { FeaturedClassText, HeroClasses } from "../Agenda";
import { ButtonLink, CheckIcon, Rich } from "../ui";

export function Hero() {
  return (
    <section id="inicio" className="bg-grid-lines relative overflow-hidden pt-28 lg:pt-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="relative mx-auto max-w-5xl text-center">
          <p
            className="animate-rise mx-auto inline-flex max-w-full items-center gap-2 rounded-2xl border sm:rounded-full border-black/10 bg-white/80 px-4 py-1.5 text-xs text-ink/70 backdrop-blur sm:text-sm"
            style={{ animationDelay: "100ms" }}
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-brand" />
            </span>
            <b className="font-semibold uppercase tracking-wide text-ink">
              {hero.badge ? (
                hero.badge.split("|").map((part, i) => (
                  <span key={i} className={i ? "block sm:inline" : ""}>
                    {i > 0 && <span className="mx-2 hidden text-brand sm:inline">|</span>}
                    {part.trim()}
                  </span>
                ))
              ) : (
                <FeaturedClassText />
              )}
            </b>
          </p>

          <h1
            className="animate-rise mt-6 font-display text-[2.6rem] leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-[4.25rem]"
            style={{ animationDelay: "200ms" }}
          >
            <Rich text={hero.title} />
          </h1>

          {/* Pílulas com fotos do curso, como no site original */}
          <Image
            src="/img/hero-pill-1.png"
            alt=""
            width={182}
            height={67}
            className="animate-rise absolute -left-40 top-24 hidden w-36 rotate-[-4deg] xl:block"
            style={{ animationDelay: "500ms" }}
          />
          <Image
            src="/img/hero-pill-2.png"
            alt=""
            width={182}
            height={67}
            className="animate-rise absolute -right-40 top-56 hidden w-36 rotate-[4deg] xl:block"
            style={{ animationDelay: "650ms" }}
          />

          <p
            className="animate-rise mx-auto mt-6 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base"
            style={{ animationDelay: "320ms" }}
          >
            <Rich text={hero.subtitle} strong="bold" />
          </p>

          {!!hero.dayItems.length && (
            <div
              className="animate-rise mx-auto mt-8 max-w-2xl rounded-2xl bg-white/80 p-5 text-left ring-1 ring-black/5 backdrop-blur sm:p-6"
              style={{ animationDelay: "370ms" }}
            >
              {hero.listTitle && <p className="font-display text-lg font-semibold text-ink">{hero.listTitle}</p>}
              <ul className="mt-3 space-y-3">
                {hero.dayItems.map((item, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-snug text-ink/80">
                    <CheckIcon className="mt-0.5 size-5 text-success" />
                    <span>
                      <Rich text={item} strong="bold" />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="animate-rise mt-8" style={{ animationDelay: "400ms" }}>
            <HeroClasses label={hero.classesLabel} />
          </div>

          <div
            className="animate-rise mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4"
            style={{ animationDelay: "420ms" }}
          >
            <ButtonLink href={buttonHref(hero.primaryButton)} className="sm:px-14">
              {hero.primaryButton.text}
            </ButtonLink>
            <ButtonLink href={buttonHref(hero.secondaryButton)} variant="ink" className="sm:px-14">
              {hero.secondaryButton.text}
            </ButtonLink>
          </div>
          {hero.note && (
            <p
              className="animate-rise mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted"
              style={{ animationDelay: "460ms" }}
            >
              <Rich text={hero.note} strong="bold" />
            </p>
          )}
        </div>

        <div
          className="animate-rise relative z-10 mx-auto mt-10 max-w-6xl lg:mt-12"
          style={{ animationDelay: "550ms" }}
        >
          {/* Foto com fundo transparente acima do quadro: as cabeças "saem" do card */}
          <Image
            src={hero.image}
            alt={hero.imageAlt}
            width={1774}
            height={887}
            priority
            sizes="(min-width: 1200px) 1152px, 100vw"
            className="aspect-[16/10] w-full object-cover object-top sm:aspect-[1774/887]"
          />
        </div>
      </div>
    </section>
  );
}
