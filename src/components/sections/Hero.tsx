import Image from "next/image";
import { buttonHref, hero } from "@/content";
import { FeaturedClassText } from "../Agenda";
import { ButtonLink, Rich } from "../ui";

export function Hero() {
  return (
    <section id="inicio" className="bg-grid-lines relative overflow-hidden pt-28 lg:pt-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="relative mx-auto max-w-5xl text-center">
          <p
            className="animate-rise mx-auto inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-4 py-1.5 text-xs text-ink/70 backdrop-blur sm:text-sm"
            style={{ animationDelay: "100ms" }}
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-brand" />
            </span>
            <span>
              <b className="font-semibold text-ink">
                <FeaturedClassText />
              </b>
            </span>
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

          <div
            className="animate-rise mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4"
            style={{ animationDelay: "420ms" }}
          >
            <ButtonLink href={buttonHref(hero.primaryButton)} className="sm:px-14">
              {hero.primaryButton.text}
            </ButtonLink>
            <ButtonLink href={buttonHref(hero.secondaryButton)} variant="ink" className="sm:px-14">
              {hero.secondaryButton.text}
            </ButtonLink>
          </div>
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
