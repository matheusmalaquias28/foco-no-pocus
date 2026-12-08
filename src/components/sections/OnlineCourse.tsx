import Image from "next/image";
import { buttonHref, onlineCourse } from "@/content";
import { Reveal } from "../Reveal";
import { ButtonLink, Rich } from "../ui";

/**
 * Apresentação do curso online, com botão para a página de vendas (/vsl).
 * A imagem é larga e tem texto (lista do que a pessoa recebe), por isso ocupa a largura toda do cartão.
 */
export function OnlineCourse() {
  return (
    <section id="curso-online" className="px-3 pt-20 sm:px-5 lg:pt-28">
      <div className="relative mx-auto max-w-[1400px] overflow-hidden rounded-[2rem] bg-navy px-5 py-12 text-white sm:px-12 sm:py-16 lg:px-16 lg:py-20">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-brand/25 blur-3xl"
        />
        <Reveal className="relative grid gap-6 lg:grid-cols-[1fr_1fr] lg:gap-14">
          <h2 className="px-1 font-display text-[1.9rem] leading-[1.12] tracking-tight sm:px-0 sm:text-[2.6rem]">
            <Rich text={onlineCourse.title} />
          </h2>
          <div className="space-y-4 px-1 text-[15px] leading-relaxed text-white/80 sm:px-0 sm:text-base lg:pt-2">
            {onlineCourse.paragraphs.map((p, i) => (
              <p key={i}>
                <Rich text={p} strong={(t) => <b className="font-semibold text-white">{t}</b>} />
              </p>
            ))}
          </div>
        </Reveal>

        <Reveal delay={120} className="relative mt-10 lg:mt-14">
          <Image
            src={onlineCourse.image}
            alt={onlineCourse.imageAlt}
            width={onlineCourse.w}
            height={onlineCourse.h}
            sizes="(min-width: 1400px) 1270px, 100vw"
            className="w-full rounded-2xl shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)] ring-1 ring-white/10"
          />
        </Reveal>

        <Reveal delay={200} className="relative mt-10 text-center lg:mt-12">
          <ButtonLink href={buttonHref(onlineCourse.button)} className="w-full sm:w-auto sm:px-16">
            {onlineCourse.button.text}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
