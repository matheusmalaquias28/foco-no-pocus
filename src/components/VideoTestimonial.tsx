import { youtubeId, type VideoTestimonial as Item } from "@/content";
import { VideoPlayer } from "./VideoPlayer";

/** Link de Shorts é sempre em pé; nos demais vale o formato escolhido para a seção. */
function isVertical(link: string, fallback: boolean) {
  return /\/shorts\//i.test(link) || fallback;
}

/**
 * Cartão de depoimento: vídeo do YouTube (opcional) + frase + nome.
 * Sem vídeo cadastrado, mostra só a frase (o vídeo aparece assim que o link for colocado no painel).
 * - "md": vídeo em cima, frase embaixo (carrossel de depoimentos).
 * - "lg": vídeo grande ao lado da frase (seção de resultados); `flip` troca o lado.
 */
export function VideoTestimonialCard({
  item,
  vertical: defaultVertical,
  tone = "dark",
  size = "md",
  flip = false,
}: {
  item: Item;
  vertical: boolean;
  tone?: "dark" | "light";
  size?: "md" | "lg";
  flip?: boolean;
}) {
  const id = youtubeId(item.video);
  const vertical = isVertical(item.video, defaultVertical);
  const dark = tone === "dark";
  const lg = size === "lg";
  const sideBySide = lg && !!id;
  const title = `Depoimento${item.name ? ` de ${item.name}` : ""}`;

  return (
    <figure
      className={`h-full rounded-3xl p-3 ${
        dark ? "bg-navy text-white" : "bg-white text-ink shadow-[0_24px_48px_-32px_rgb(0_0_0/0.35)] ring-1 ring-black/5"
      } ${
        sideBySide
          ? `grid items-center gap-4 sm:p-4 md:gap-10 ${
              vertical ? "md:grid-cols-[minmax(0,22rem)_1fr]" : "md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
            }`
          : "flex flex-col"
      }`}
    >
      {id && (
        <VideoPlayer
          id={id}
          vertical={vertical}
          title={title}
          cover={item.cover}
          label={item.name}
          className={`rounded-2xl ${sideBySide && vertical ? "mx-auto w-full max-w-[22rem]" : "w-full"} ${
            sideBySide && flip ? "md:order-last" : ""
          }`}
        />
      )}
      <div className={`flex flex-1 flex-col ${lg ? "px-3 py-4 sm:px-6 md:py-8" : "p-3 pt-4"}`}>
        {item.quote && (
          <blockquote
            className={`relative font-display leading-snug ${sideBySide ? "" : "flex-1"} ${
              lg ? "text-2xl sm:text-3xl" : "text-lg"
            } ${dark ? "text-white/95" : "text-ink/90"}`}
          >
            <span aria-hidden="true" className={`mb-1 block font-display leading-none text-brand ${lg ? "text-7xl" : "text-5xl"}`}>
              “
            </span>
            {item.quote.trim().replace(/^["“]\s*/, "").replace(/\s*["”]$/, "")}
          </blockquote>
        )}
        {(item.name || item.role) && (
          <figcaption className={`mt-6 border-t pt-4 ${dark ? "border-white/10" : "border-black/5"}`}>
            {item.name && (
              <p className={`font-display font-semibold leading-tight ${lg ? "text-lg" : ""}`}>{item.name}</p>
            )}
            {item.role && (
              <p className={`mt-1 leading-snug ${lg ? "text-sm" : "text-xs"} ${dark ? "text-white/60" : "text-muted"}`}>
                {item.role}
              </p>
            )}
          </figcaption>
        )}
      </div>
    </figure>
  );
}
