import Image from "next/image";
import { audience } from "@/content";
import { Reveal } from "../Reveal";
import { Rich, SectionTitle } from "../ui";

function UserBadge() {
  return (
    <span className="grid size-9 place-items-center rounded-lg bg-brand text-white">
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5v.5H4V20Z" />
      </svg>
    </span>
  );
}

export function Audience() {
  const odd = audience.items.length % 2 === 1;
  return (
    <section id="para-quem" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionTitle className="text-center">
            <Rich text={audience.title} />
          </SectionTitle>
        </Reveal>

        <ul className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          {audience.items.map((a, i) => (
            <Reveal
              as="li"
              key={i}
              delay={i * 90}
              className={`group relative isolate flex min-h-64 flex-col overflow-hidden rounded-2xl bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgb(0_0_0/0.3)] lg:min-h-72 lg:p-8 ${
                odd && i === audience.items.length - 1 ? "sm:col-span-2" : ""
              }`}
            >
              <UserBadge />
              <p className="relative z-10 mt-4 max-w-[62%] text-[15px] leading-snug text-ink/75 lg:mt-5 lg:text-base">
                <span className="block font-display text-xl leading-tight text-ink lg:text-2xl">
                  <Rich text={a.title} strong={(t) => <b className="font-semibold">{t}</b>} />
                </span>
                <span className="mt-2 block">
                  <Rich text={a.subtitle} strong="bold" />
                </span>
              </p>
              <Image
                src={a.image}
                alt=""
                width={a.w}
                height={a.h}
                sizes="(min-width: 1024px) 240px, 40vw"
                className="absolute -bottom-1 right-0 -z-10 h-[78%] max-w-[44%] object-contain object-bottom transition duration-500 group-hover:scale-105 sm:h-[72%] lg:right-6 lg:h-[86%]"
              />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
