import Image from "next/image";
import { buttonHref, offer } from "@/content";
import { ClassCards } from "../Agenda";
import { Reveal } from "../Reveal";
import { ButtonLink, Rich, WhatsAppIcon } from "../ui";

/** Bloco "Próximas turmas": cartões com cidade, data, horário e local + dica de hospedagem. */
export function Offer() {
  return (
    <section id="turmas" className="bg-glow px-5 py-20 sm:px-8 lg:py-28">
      <Reveal className="mx-auto max-w-3xl rounded-[2rem] bg-white px-5 py-12 text-center shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] sm:px-12">
        <Image src="/img/logo-dark.png" alt="Foco no POCUS" width={676} height={821} className="mx-auto h-20 w-auto" />

        <h2 className="mt-6 font-display text-4xl leading-[1.1] tracking-tight sm:text-5xl">
          <Rich text={offer.title} />
        </h2>

        <div className="mt-10">
          <ClassCards buttonText={offer.cardButtonText} />
        </div>

        {(offer.travelTitle || offer.travelText) && (
          <div className="mt-6 flex items-start gap-4 rounded-2xl border border-black/5 px-5 py-4 text-left">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-navy text-white">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 21V8l9-5 9 5v13M3 21h18M9 21v-6h6v6M9 11h.01M15 11h.01" />
              </svg>
            </span>
            <p className="text-[15px] leading-relaxed text-ink/80">
              {offer.travelTitle && <b className="block font-semibold text-ink">{offer.travelTitle}</b>}
              {offer.travelText}
            </p>
          </div>
        )}

        {offer.button.text && (
          <ButtonLink href={buttonHref(offer.button)} className="mt-8 w-full sm:w-auto sm:px-16">
            {offer.button.text}
          </ButtonLink>
        )}

        <div className="mt-12 border-t border-black/5 pt-10">
          <WhatsAppIcon className="mx-auto size-12 text-whatsapp" />
          <p className="mt-4 text-ink/80">
            <Rich text={offer.helpText} strong="bold" />
          </p>
          <ButtonLink href={buttonHref(offer.helpButton)} variant="whatsapp" className="mt-6 sm:px-14">
            {offer.helpButton.text}
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
