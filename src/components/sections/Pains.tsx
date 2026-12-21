import { buttonHref, pains } from "@/content";
import { Reveal } from "../Reveal";
import { ButtonLink, CheckIcon, Rich, SectionTitle } from "../ui";

export function Pains() {
  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
        <Reveal>
          <SectionTitle>
            <Rich text={pains.title} brClassName="hidden sm:block" />
          </SectionTitle>
        </Reveal>
        <Reveal delay={100}>
          <p className="mx-auto mt-6 max-w-2xl leading-relaxed text-muted">
            <Rich text={pains.text} strong="bold" />
          </p>
        </Reveal>

        <ul className="mt-12 grid gap-4 text-left sm:grid-cols-3 sm:gap-6">
          {pains.items.map((p, i) => (
            <Reveal
              as="li"
              key={p}
              delay={i * 100}
              className="rounded-2xl bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgb(0_0_0/0.25)]"
            >
              <CheckIcon className="size-7 text-success" />
              <p className="mt-6 font-display text-xl leading-snug text-ink/90">
                <Rich text={p} />
              </p>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={150}>
          <p className="mx-auto mt-10 max-w-md text-sm font-semibold leading-relaxed text-ink/80">
            <Rich text={pains.closing} strong="bold" />
          </p>
          <ButtonLink href={buttonHref(pains.button)} className="mt-8 w-full sm:w-auto sm:px-20">
            {pains.button.text}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
