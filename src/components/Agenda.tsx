"use client";

import { useSyncExternalStore } from "react";
import {
  classes,
  classStatusLabel,
  formatClassDate,
  shortClassDate,
  type ClassStatus,
  type CourseClass,
} from "@/content";
import { classKey, selectClass } from "./enroll/store";
import { ButtonLink } from "./ui";

const noop = () => () => {};
const pad = (n: number) => String(n).padStart(2, "0");
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * Turmas futuras. No servidor (página estática) mostra a lista inteira;
 * no navegador esconde as que já passaram, então o site não fica com data vencida.
 */
export function useUpcomingClasses(): CourseClass[] {
  const today = useSyncExternalStore(noop, todayISO, () => null);
  return today ? classes.filter((c) => c.dateISO >= today) : classes;
}

export function useFeaturedClass(): CourseClass | null {
  const list = useUpcomingClasses();
  return list.find((c) => c.status === "abertas") ?? list.find((c) => c.status === "agendado") ?? null;
}

export function enrollMessage(c: CourseClass) {
  return c.status === "abertas"
    ? `Olá! Quero me inscrever na turma ${c.city === "Rio de Janeiro" ? "do" : "de"} ${c.city} (${shortClassDate(c.dateISO)}) do Foco no POCUS.`
    : `Olá! Quero entrar na lista de interesse da turma ${c.city === "Rio de Janeiro" ? "do" : "de"} ${c.city} (${shortClassDate(c.dateISO)}) do Foco no POCUS.`;
}

/** Texto curto da turma em destaque, ex.: "Inscrições abertas: Rio de Janeiro, 05 de dezembro". */
export function FeaturedClassText({ fallback = "Novas turmas em breve" }: { fallback?: string }) {
  const c = useFeaturedClass();
  if (!c) return <>{fallback}</>;
  return (
    <>
      {classStatusLabel[c.status]}: {c.city}, {formatClassDate(c.dateISO)}
    </>
  );
}

const pill: Record<ClassStatus, string> = {
  abertas: "bg-success/10 text-success",
  esgotado: "bg-ink/5 text-ink/50",
  agendado: "bg-navy/10 text-navy",
};

/** Turmas em destaque no topo: "Rio de Janeiro · 30 de janeiro". */
export function HeroClasses({ label }: { label: string }) {
  const list = useUpcomingClasses().filter((c) => c.status !== "esgotado");
  if (!list.length) return null;
  return (
    <div className="flex flex-col items-center gap-2">
      {label && <p className="text-xs font-semibold uppercase tracking-widest text-muted">{label}</p>}
      <ul className="flex flex-wrap justify-center gap-2">
        {list.map((c) => (
          <li key={c.dateISO + c.city}>
            <a
              href="#inscricao"
              onClick={() => selectClass(classKey(c))}
              className="inline-flex items-center gap-2 rounded-full bg-brand/[0.08] px-4 py-2 text-sm text-ink ring-1 ring-brand/25 transition hover:bg-brand/15"
            >
              <svg viewBox="0 0 24 24" className="size-4 text-brand" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
              </svg>
              <b className="font-semibold">{c.city}</b>
              <span className="text-ink/70">{formatClassDate(c.dateISO)}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Cartões das próximas turmas (bloco "Próximas turmas"): cidade, data, horário e local.
 * O botão leva ao formulário de inscrição já com a cidade marcada.
 */
export function ClassCards({ buttonText }: { buttonText: string }) {
  const list = useUpcomingClasses();
  if (!list.length) {
    return (
      <p className="rounded-2xl bg-surface px-5 py-6 text-center font-display text-2xl font-bold text-brand">
        Novas turmas em breve
      </p>
    );
  }
  return (
    <ul className={`grid gap-4 text-left ${list.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {list.map((c) => {
        const soldOut = c.status === "esgotado";
        return (
          <li
            key={c.dateISO + c.city}
            className={`flex flex-col rounded-2xl p-5 sm:p-6 ${
              c.status === "abertas" ? "bg-brand/[0.06] ring-1 ring-brand/30" : "bg-surface"
            } ${soldOut ? "opacity-60" : ""}`}
          >
            {c.status !== "abertas" && (
              <span className={`mb-3 self-start rounded-full px-2.5 py-0.5 text-xs font-medium ${pill[c.status]}`}>
                {classStatusLabel[c.status]}
              </span>
            )}
            <p className={`font-display text-2xl font-semibold leading-tight ${soldOut ? "line-through" : ""}`}>
              {c.city}
            </p>
            <p className="mt-2 text-[15px] text-ink/80">
              {formatClassDate(c.dateISO)}
              {c.time && <>, das {c.time}</>}
            </p>
            {c.venue && (
              <p className="mt-1 text-[15px] text-ink/80">
                <b className="font-semibold text-ink">Local:</b> {c.venue}
              </p>
            )}
            {!soldOut && (
              <div className="mt-auto pt-5">
                <ButtonLink
                  href="#inscricao"
                  onClick={() => selectClass(classKey(c))}
                  className="w-full !px-5 !py-3 !text-base"
                >
                  {buttonText}
                </ButtonLink>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Lista simples para o rodapé. */
export function AgendaFooterList() {
  const list = useUpcomingClasses();
  if (!list.length) return <p className="mt-3 text-sm text-white/70">Novas turmas em breve</p>;
  return (
    <ul className="mt-3 space-y-1.5 text-sm text-white/70">
      {list.map((c) => (
        <li key={c.dateISO + c.city} className={c.status === "esgotado" ? "text-white/40" : ""}>
          <b className="font-semibold text-white/90">{shortClassDate(c.dateISO)}</b> · {c.city}
          <span className="block text-xs text-white/45">{classStatusLabel[c.status]}</span>
        </li>
      ))}
    </ul>
  );
}
