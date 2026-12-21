"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { CLEAN_PLAYER_VARS, YT_STATE, loadYouTubeApi, type YTPlayer } from "@/lib/youtube";

/** Avisa os outros players para pausarem quando um começa a tocar. */
const PLAY_EVENT = "fnp:video-play";

type Phase = "idle" | "loading" | "playing" | "paused" | "ended" | "error";

const fmt = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};

/**
 * Player de depoimento sem a interface do YouTube (foto/nome do canal, título, logo, "mais vídeos").
 * - Só carrega o YouTube quando a pessoa clica (página continua leve com vários vídeos).
 * - Controles próprios: play/pause, barra de progresso, som e tela cheia.
 * - Tela cheia de verdade onde o navegador permite; no iPhone, ocupa a tela inteira da página.
 */
export function VideoPlayer({
  id,
  title,
  vertical,
  cover = "",
  label = "",
  className = "",
}: {
  id: string;
  title: string;
  vertical: boolean;
  /** Capa enviada no painel. Sem ela, mostra uma capa com as cores da marca (a miniatura do YouTube nunca aparece). */
  cover?: string;
  /** Nome que aparece na capa padrão. */
  label?: string;
  className?: string;
}) {
  const uid = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [time, setTime] = useState({ current: 0, duration: 0 });
  const [muted, setMuted] = useState(false);
  const [full, setFull] = useState(false);

  // cria o player na primeira vez que a pessoa aperta play
  const start = useCallback(async () => {
    if (playerRef.current) return;
    setPhase("loading");
    const YT = await loadYouTubeApi();
    const mount = mountRef.current;
    if (!mount) return;
    const target = document.createElement("div");
    mount.appendChild(target);
    playerRef.current = new YT.Player(target, {
      videoId: id,
      host: "https://www.youtube-nocookie.com",
      playerVars: { ...CLEAN_PLAYER_VARS, autoplay: 1 },
      events: {
        onReady: (e) => {
          e.target.playVideo();
          // se o navegador bloquear o play automático, mostra o botão de novo
          window.setTimeout(() => {
            if (e.target.getPlayerState() !== YT_STATE.PLAYING) setPhase((p) => (p === "loading" ? "paused" : p));
          }, 1500);
        },
        onStateChange: (e) => {
          if (e.data === YT_STATE.PLAYING) {
            setPhase("playing");
            window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: uid }));
          } else if (e.data === YT_STATE.PAUSED) setPhase("paused");
          else if (e.data === YT_STATE.ENDED) setPhase("ended");
        },
        onError: () => setPhase("error"),
      },
    });
  }, [id, uid]);

  // limpa o player ao sair da página
  useEffect(() => {
    const mount = mountRef.current;
    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
      if (mount) mount.innerHTML = "";
    };
  }, []);

  // pausa quando outro depoimento começa a tocar
  useEffect(() => {
    const onOther = (e: Event) => {
      if ((e as CustomEvent<string>).detail !== uid) playerRef.current?.pauseVideo();
    };
    window.addEventListener(PLAY_EVENT, onOther);
    return () => window.removeEventListener(PLAY_EVENT, onOther);
  }, [uid]);

  // tempo do vídeo para a barra de progresso
  useEffect(() => {
    if (phase !== "playing") return;
    const t = window.setInterval(() => {
      const p = playerRef.current;
      if (p) setTime({ current: p.getCurrentTime(), duration: p.getDuration() });
    }, 250);
    return () => window.clearInterval(t);
  }, [phase]);

  // sai da tela cheia pelo Esc / gesto do sistema
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    document.addEventListener("fullscreenchange", onChange);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // trava a rolagem da página na tela cheia "simulada" (iPhone)
  useEffect(() => {
    if (!full) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prev;
    };
  }, [full]);

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p) return void start();
    if (phase === "ended") p.seekTo(0, true);
    if (p.getPlayerState() === YT_STATE.PLAYING) p.pauseVideo();
    else p.playVideo();
  };

  const toggleMute = () => {
    const p = playerRef.current;
    if (!p) return;
    if (p.isMuted()) p.unMute();
    else p.mute();
    setMuted(!p.isMuted());
  };

  const toggleFull = async () => {
    const el = wrapRef.current;
    if (!el) return;
    if (full) {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      setFull(false);
      return;
    }
    setFull(true);
    // começa o vídeo junto (sem esperar o navegador responder ao pedido de tela cheia)
    if (!playerRef.current) void start();
    if (el.requestFullscreen) await el.requestFullscreen().catch(() => {});
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const p = playerRef.current;
    if (!p || !time.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const to = ((e.clientX - rect.left) / rect.width) * time.duration;
    p.seekTo(to, true);
    setTime((t) => ({ ...t, current: to }));
  };

  const started = phase !== "idle";
  const showBigPlay = phase === "idle" || phase === "paused" || phase === "ended";
  const progress = time.duration ? (time.current / time.duration) * 100 : 0;

  return (
    <div
      ref={wrapRef}
      className={
        full
          ? "fixed inset-0 z-[100] flex items-center justify-center bg-black"
          : `relative overflow-clip bg-navy-deep ${vertical ? "aspect-[9/16]" : "aspect-video"} ${className}`
      }
    >
      <div
        className={`group/player relative overflow-clip ${
          full ? (vertical ? "aspect-[9/16] h-full max-w-full" : "aspect-video max-h-full w-full") : "size-full"
        }`}
      >
        {/*
          Esconde a interface do YouTube: o iframe tem 3x a altura da caixa e fica centralizado,
          então o vídeo aparece no meio e as barras do YouTube (presas às bordas) ficam fora da área visível.
        */}
        <div className="pointer-events-none absolute inset-x-0 top-[-100%] h-[300%]">
          <div ref={mountRef} className="size-full [&>iframe]:size-full" />
        </div>

        {/* capa até o vídeo começar (própria, nunca a do YouTube) */}
        {(phase === "idle" || phase === "loading" || phase === "error") &&
          (cover ? (
            <Image
              src={cover}
              alt=""
              fill
              sizes={vertical ? "400px" : "(min-width: 1024px) 800px, 100vw"}
              className="object-cover"
            />
          ) : (
            <BrandCover label={label} vertical={vertical} />
          ))}

        {/* camada de clique (o iframe nunca recebe clique, assim a interface do YouTube não aparece) */}
        <button
          type="button"
          onClick={togglePlay}
          aria-label={phase === "playing" ? `Pausar: ${title}` : `Assistir: ${title}`}
          className={`absolute inset-0 grid place-items-center ${
            showBigPlay ? "bg-gradient-to-t from-navy-deep/70 via-navy-deep/10 to-transparent" : ""
          }`}
        >
          {phase === "loading" && (
            <span className="size-12 animate-spin rounded-full border-4 border-white/25 border-t-white" />
          )}
          {showBigPlay && (
            <span className="grid size-16 place-items-center rounded-full bg-brand text-white shadow-[0_0_0_12px_rgb(230_57_70/0.25)] transition duration-300 hover:scale-110 sm:size-20">
              {phase === "ended" ? (
                <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="ml-1 size-8 sm:size-9" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.98-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
                </svg>
              )}
            </span>
          )}
          {phase === "error" && (
            <span className="absolute inset-x-4 bottom-16 rounded-lg bg-black/60 px-3 py-2 text-center text-sm text-white">
              Não foi possível carregar o vídeo.
            </span>
          )}
        </button>

        {/* controles próprios */}
        <div
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pb-2.5 pt-8 text-white transition-opacity duration-300 ${
            started && phase !== "playing" ? "opacity-100" : "opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/player:opacity-100"
          } ${!started ? "!opacity-100" : ""}`}
        >
          {started && (
            <div
              role="slider"
              aria-label="Posição do vídeo"
              aria-valuemin={0}
              aria-valuemax={Math.round(time.duration)}
              aria-valuenow={Math.round(time.current)}
              tabIndex={-1}
              onClick={seek}
              className="group/bar relative mb-2 h-4 cursor-pointer"
            >
              <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/30">
                <div className="h-full rounded-full bg-brand" style={{ width: `${progress}%` }} />
              </div>
              <span
                className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand shadow"
                style={{ left: `${progress}%` }}
              />
            </div>
          )}
          <div className="flex items-center gap-1">
            {started && (
              <>
                <CtrlButton label={phase === "playing" ? "Pausar" : "Reproduzir"} onClick={togglePlay}>
                  {phase === "playing" ? (
                    <path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" stroke="none" />
                  ) : (
                    <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.98-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" fill="currentColor" stroke="none" />
                  )}
                </CtrlButton>
                <CtrlButton label={muted ? "Ativar som" : "Tirar som"} onClick={toggleMute}>
                  <path d="M11 5 6 9H2v6h4l5 4V5Z" fill="currentColor" />
                  {muted ? <path d="m22 9-6 6M16 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
                </CtrlButton>
                <span className="ml-1 text-xs tabular-nums text-white/85">
                  {fmt(time.current)} / {fmt(time.duration)}
                </span>
              </>
            )}
            <CtrlButton label={full ? "Sair da tela cheia" : "Tela cheia"} onClick={toggleFull} className="ml-auto">
              {full ? (
                <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
              ) : (
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              )}
            </CtrlButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Capa padrão: fundo da marca, logo e nome de quem fala. */
function BrandCover({ label, vertical }: { label: string; vertical: boolean }) {
  return (
    <div className="bg-glow absolute inset-0 flex flex-col items-center justify-between overflow-hidden px-5 py-8 text-center text-white">
      <span className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-brand/30 blur-3xl" />
      <Image
        src="/img/logo-light.png"
        alt=""
        width={676}
        height={821}
        className={`relative w-auto opacity-90 ${vertical ? "h-14" : "h-12 sm:h-16"}`}
      />
      <span className="relative">
        {label && (
          <span className={`block font-display font-semibold leading-tight ${vertical ? "text-xl" : "text-lg sm:text-2xl"}`}>
            {label}
          </span>
        )}
        <span className="mt-1 block text-xs uppercase tracking-widest text-white/60">Depoimento em vídeo</span>
      </span>
    </div>
  );
}

function CtrlButton({
  label,
  onClick,
  className = "",
  children,
}: {
  label: string;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid size-9 place-items-center rounded-full transition hover:bg-white/15 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  );
}
