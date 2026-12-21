import { hero, video, youtubeId } from "@/content";
import { Reveal } from "../Reveal";
import { Rich, SectionTitle } from "../ui";
import { LiteYouTube } from "../LiteYouTube";

/**
 * Faixa escura logo abaixo da foto da equipe: frase de prova (turmas e alunos) e o vídeo.
 * O vídeo só aparece quando houver link no painel.
 */
export function VideoSection() {
  const id = youtubeId(video.youtubeId);
  return (
    <section
      id="sobre"
      className={`bg-glow relative -mt-40 pt-52 text-white sm:-mt-48 sm:pt-60 ${id ? "pb-20 lg:pb-28" : "pb-14 lg:pb-16"}`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {hero.imageCaption && (
          <Reveal>
            <p className="mx-auto max-w-2xl text-center font-display text-xl leading-snug text-white/90 sm:text-2xl">
              <Rich text={hero.imageCaption} strong={(t) => <b className="font-bold text-white">{t}</b>} />
            </p>
          </Reveal>
        )}
        {id && (
          <>
            <Reveal className="mt-16">
              <SectionTitle className="text-center">
                <Rich text={video.title} brClassName="hidden sm:block" />
              </SectionTitle>
            </Reveal>
            <Reveal delay={120} className="mx-auto mt-10 max-w-4xl">
              <LiteYouTube id={id} title={plainTitle(video.title)} poster={video.poster} />
            </Reveal>
          </>
        )}
      </div>
    </section>
  );
}

const plainTitle = (t: string) => t.replace(/\*\*/g, "").replace(/\n/g, " ");
