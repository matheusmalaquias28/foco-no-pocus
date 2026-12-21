"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { enrollForm, fillTemplate, formatClassDate, whatsapp, type CourseClass } from "@/content";
import { useUpcomingClasses } from "../Agenda";
import { classKey, selectClass, useSelectedClass } from "../enroll/store";
import { Reveal } from "../Reveal";
import { Rich, SectionTitle, WhatsAppIcon } from "../ui";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

const input =
  "mt-2 w-full rounded-xl border border-black/10 bg-white px-4 py-3.5 text-ink outline-none transition placeholder:text-ink/35 focus:border-brand focus:ring-4 focus:ring-brand/15";
const choice =
  "flex cursor-pointer items-center gap-3 rounded-xl border border-black/10 bg-white px-4 py-3 text-[15px] text-ink/80 transition hover:border-brand/40 has-[:checked]:border-brand has-[:checked]:bg-brand/5 has-[:checked]:text-ink has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/15";

/** (22) 99269-1149 enquanto digita. */
function maskPhone(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

type Done = { firstName: string; link: string; saved: boolean; id: string };

/** Bloco "Faça sua inscrição": grava na planilha e depois oferece o WhatsApp com a mensagem pronta. */
export function EnrollForm() {
  const classes = useUpcomingClasses().filter((c) => c.status !== "esgotado");
  const selected = useSelectedClass();
  const [career, setCareer] = useState("");
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // só uma turma aberta: já vem marcada
  const onlyOne = classes.length === 1 ? classKey(classes[0]) : "";
  const current = classes.some((c) => classKey(c) === selected) ? selected : onlyOne;

  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = new FormData(e.currentTarget);
    const nome = String(form.get("nome") ?? "").trim().replace(/\s+/g, " ");
    const chosen: CourseClass | undefined = classes.find((c) => classKey(c) === current);
    const turma = chosen ? `${chosen.city}, ${formatClassDate(chosen.dateISO)}` : "Próxima turma (a definir)";

    if (phone.replace(/\D/g, "").length < 10) {
      setError("Digite o WhatsApp com DDD.");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    setSending(true);
    setError("");
    let saved = false;
    let id = "";
    try {
      const res = await fetch("/api/inscricao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo: "inscricao",
          nome,
          whatsapp: phone,
          turma,
          momento: career,
          website: String(form.get("website") ?? ""),
          pagina: window.location.href,
          ...Object.fromEntries(UTM_KEYS.map((k) => [k, params.get(k) ?? ""])),
        }),
      });
      const body = (await res.json().catch(() => null)) as { ok?: boolean; saved?: boolean; id?: string; error?: string } | null;
      if (!res.ok || !body?.ok) {
        setError(body?.error ?? "Não foi possível enviar agora. Tente de novo em instantes.");
        setSending(false);
        return;
      }
      saved = !!body.saved;
      id = body.id ?? "";
    } catch {
      // sem internet ou servidor fora: ainda dá para seguir pelo WhatsApp
    }

    const message = fillTemplate(enrollForm.whatsappMessage, { nome, cidade: chosen?.city ?? "na próxima turma" });
    setDone({ firstName: nome.split(" ")[0], link: whatsapp(message), saved, id });
    setSending(false);
  }

  function onOpenWhatsapp() {
    if (!done?.id) return;
    // marca na planilha quem clicou (não bloqueia a abertura do WhatsApp)
    fetch("/api/inscricao", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo: "whatsapp", id: done.id }),
      keepalive: true,
    }).catch(() => {});
  }

  return (
    <section id="inscricao" className="bg-surface py-20 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 sm:px-8 lg:grid-cols-[1fr_minmax(0,34rem)] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28">
          <SectionTitle>
            <Rich text={enrollForm.title} />
          </SectionTitle>
          <p className="mt-5 max-w-md leading-relaxed text-muted">
            <Rich text={enrollForm.text} strong="bold" />
          </p>
        </Reveal>

        <Reveal delay={100}>
          <div className="rounded-[2rem] bg-white p-6 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_40px_80px_-40px_rgb(24_53_86/0.45)] sm:p-10">
            {done ? (
              <div ref={doneRef} tabIndex={-1} role="status" className="text-center outline-none">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-success/10 text-success">
                  <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m5 12.5 4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <p className="mt-6 font-display text-2xl leading-snug text-ink">
                  {done.saved
                    ? fillTemplate(enrollForm.successText, { nome: done.firstName })
                    : `${done.firstName}, falta só um passo: abra o WhatsApp e envie a mensagem que já está pronta para receber o valor da sua cidade.`}
                </p>
                <a
                  href={done.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onOpenWhatsapp}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-whatsapp px-8 py-4 font-button text-lg text-white transition hover:scale-[1.01] hover:brightness-95"
                >
                  <WhatsAppIcon className="size-6" />
                  {enrollForm.whatsappButtonText}
                </a>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-6">
                <label className="block">
                  <span className="text-sm font-medium text-ink/80">{enrollForm.nameLabel}</span>
                  <input name="nome" required minLength={3} maxLength={120} autoComplete="name" className={input} />
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-ink/80">{enrollForm.phoneLabel}</span>
                  <input
                    name="whatsapp"
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="(00) 00000-0000"
                    value={phone}
                    onChange={(e) => setPhone(maskPhone(e.target.value))}
                    className={input}
                  />
                </label>

                <fieldset>
                  <legend className="text-sm font-medium text-ink/80">{enrollForm.classLabel}</legend>
                  {classes.length ? (
                    <div className="mt-2 grid gap-2">
                      {classes.map((c) => {
                        const key = classKey(c);
                        return (
                          <label key={key} className={choice}>
                            <input
                              type="radio"
                              name="turma"
                              value={key}
                              required
                              checked={current === key}
                              onChange={() => selectClass(key)}
                              className="size-4 accent-brand"
                            />
                            <span>
                              <b className="font-semibold text-ink">{c.city}</b>, {formatClassDate(c.dateISO)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="mt-2 rounded-xl bg-surface px-4 py-3 text-[15px] text-ink/70">
                      Novas turmas em breve. Envie seus dados para ser avisado.
                    </p>
                  )}
                </fieldset>

                <fieldset>
                  <legend className="text-sm font-medium text-ink/80">{enrollForm.careerLabel}</legend>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    {enrollForm.careerOptions.map((o) => (
                      <label key={o} className={choice}>
                        <input
                          type="radio"
                          name="momento"
                          value={o}
                          required
                          checked={career === o}
                          onChange={() => setCareer(o)}
                          className="size-4 accent-brand"
                        />
                        {o}
                      </label>
                    ))}
                  </div>
                </fieldset>

                {/* campo escondido contra robôs */}
                <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

                {error && (
                  <p role="alert" className="rounded-xl bg-brand/10 px-4 py-3 text-sm text-brand-dark">
                    {error}
                  </p>
                )}

                <div>
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-8 py-4 font-button text-lg text-white shadow-[0_10px_30px_-10px_rgb(230_57_70/0.7)] transition hover:scale-[1.01] hover:bg-brand-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-70"
                  >
                    {sending ? "Enviando…" : enrollForm.buttonText}
                  </button>
                  <p className="mt-4 text-center text-sm text-muted">{enrollForm.privacyNote}</p>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
