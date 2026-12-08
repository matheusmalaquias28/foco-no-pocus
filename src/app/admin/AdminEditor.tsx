"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ContentFile } from "@/lib/admin/storage";
import { deployStatus, logout, publish } from "./actions";
import { ObjectFields, type FieldCtx, type Path } from "./fields";
import { allSections, sectionGroups, type SectionDef } from "./schema";

type Content = Record<ContentFile, unknown>;
type Status =
  | { kind: "idle" }
  | { kind: "publishing" }
  | { kind: "deploying"; startedAt: number }
  | { kind: "live"; url: string | null }
  | { kind: "slow" }
  | { kind: "saved-local" }
  | { kind: "error"; message: string };

const FILES: ContentFile[] = ["site", "vsl"];

function getSection(content: Content, s: SectionDef) {
  return (content[s.file] as Record<string, unknown>)[s.key];
}

/** Primeiro item de cada lista do conteúdo original, usado como modelo ao adicionar em lista vazia. */
function collectTemplates(content: Content) {
  const map = new Map<string, unknown>();
  const walk = (v: unknown, path: string) => {
    if (Array.isArray(v)) {
      if (v.length && !map.has(path)) map.set(path, v[0]);
      v.forEach((x) => walk(x, `${path}.*`));
    } else if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
    }
  };
  for (const f of FILES) walk(content[f], f);
  return map;
}

export function AdminEditor({ initial, mode }: { initial: Content; mode: "github" | "local" }) {
  const [draft, setDraft] = useState<Content>(initial);
  const [saved, setSaved] = useState<Content>(initial);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [pendingImages, setPendingImages] = useState<Record<string, string>>({});
  const [activeId, setActiveId] = useState(allSections[0].id);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [sha, setSha] = useState<string | null>(null);

  const templates = useMemo(() => collectTemplates(initial), [initial]);
  const active = allSections.find((s) => s.id === activeId) ?? allSections[0];

  const isDirty = useCallback(
    (s: SectionDef) => JSON.stringify(getSection(draft, s)) !== JSON.stringify(getSection(saved, s)),
    [draft, saved],
  );
  const changedFiles = FILES.filter((f) => JSON.stringify(draft[f]) !== JSON.stringify(saved[f]));
  const dirty = changedFiles.length > 0;

  // aviso ao sair com alterações não publicadas
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  // acompanha o deploy da Vercel depois de publicar
  useEffect(() => {
    if (status.kind !== "deploying" || !sha) return;
    let stop = false;
    const tick = async () => {
      if (stop) return;
      const res = await deployStatus(sha).catch(() => null);
      if (stop) return;
      if (res?.state === "success") return setStatus({ kind: "live", url: res.url });
      if (res?.state === "failure")
        return setStatus({ kind: "error", message: "O deploy falhou na Vercel. Avise o desenvolvedor." });
      if (Date.now() - status.startedAt > 6 * 60_000) return setStatus({ kind: "slow" });
      timer = setTimeout(tick, 8000);
    };
    let timer = setTimeout(tick, 8000);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [status, sha]);

  const ctx: FieldCtx = {
    section: active,
    previews,
    addImage: (path, dataUrl) => {
      setPreviews((p) => ({ ...p, [path]: dataUrl }));
      setPendingImages((p) => ({ ...p, [path]: dataUrl }));
    },
    template: (path: Path) => {
      // seções que são listas chegam embrulhadas em { [key]: lista }, então o 1º trecho do caminho se repete
      const rel = Array.isArray(getSection(draft, active)) ? path.slice(1) : path;
      const key = [active.file, active.key, ...rel].map((p) => (typeof p === "number" ? "*" : p)).join(".");
      return templates.get(key) as never;
    },
  };

  function updateSection(value: unknown) {
    setDraft((d) => ({
      ...d,
      [active.file]: { ...(d[active.file] as Record<string, unknown>), [active.key]: value },
    }));
    if (status.kind !== "publishing" && status.kind !== "deploying") setStatus({ kind: "idle" });
  }

  async function onPublish() {
    if (!dirty) return;
    setStatus({ kind: "publishing" });
    const json = JSON.stringify(draft);
    const images = Object.entries(pendingImages)
      .filter(([path]) => json.includes(`"${path}"`))
      .map(([path, dataUrl]) => ({ path, base64: dataUrl.slice(dataUrl.indexOf(",") + 1) }));
    const content = Object.fromEntries(changedFiles.map((f) => [f, JSON.stringify(draft[f])]));

    const res = await publish({ content, images }).catch((e: unknown) => ({
      ok: false as const,
      error: e instanceof Error ? e.message : "Falha de conexão.",
    }));
    if (!res.ok) return setStatus({ kind: "error", message: res.error });

    setSaved(draft);
    setPendingImages({});
    if (res.mode === "local") return setStatus({ kind: "saved-local" });
    setSha(res.sha);
    setStatus({ kind: "deploying", startedAt: Date.now() });
  }

  function onDiscard() {
    if (!confirm("Descartar todas as alterações que ainda não foram publicadas?")) return;
    setDraft(saved);
    setPendingImages({});
    setStatus({ kind: "idle" });
  }

  const sectionValue = getSection(draft, active);

  return (
    <div className="min-h-svh">
      {/* barra superior */}
      <header className="sticky top-0 z-30 border-b border-black/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Image src="/img/logo-dark.png" alt="" width={676} height={821} className="h-9 w-auto" />
          <div className="mr-auto leading-tight">
            <p className="font-display text-lg font-semibold">Painel do site</p>
            <p className="text-xs text-muted">
              {mode === "local" ? "Modo local (grava nos arquivos do projeto)" : "Foco no POCUS"}
            </p>
          </div>
          <StatusPill status={status} dirty={dirty} />
          {dirty && (
            <button
              type="button"
              onClick={onDiscard}
              className="rounded-lg px-3 py-2 text-sm text-ink/70 transition hover:bg-surface hover:text-ink"
            >
              Descartar
            </button>
          )}
          <button
            type="button"
            onClick={onPublish}
            disabled={!dirty || status.kind === "publishing"}
            className="rounded-lg bg-brand px-5 py-2.5 font-button text-white shadow-[0_8px_20px_-8px_rgb(230_57_70/0.7)] transition hover:bg-brand-dark disabled:bg-ink/20 disabled:shadow-none"
          >
            {status.kind === "publishing" ? "Publicando…" : "Publicar alterações"}
          </button>
          <form action={logout}>
            <button type="submit" className="rounded-lg px-3 py-2 text-sm text-ink/60 transition hover:bg-surface hover:text-ink">
              Sair
            </button>
          </form>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[260px_1fr]">
        {/* menu de seções */}
        <nav aria-label="Seções" className="lg:sticky lg:top-24 lg:max-h-[calc(100svh-7rem)] lg:self-start lg:overflow-y-auto">
          <select
            value={activeId}
            onChange={(e) => setActiveId(e.target.value)}
            className="w-full rounded-lg border border-black/15 bg-white px-3 py-2.5 lg:hidden"
            aria-label="Escolha a seção"
          >
            {sectionGroups.map((g) => (
              <optgroup key={g.title} label={g.title}>
                {g.sections.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                    {isDirty(s) ? " •" : ""}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <div className="hidden space-y-6 lg:block">
            {sectionGroups.map((g) => (
              <div key={g.title}>
                <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted">{g.title}</p>
                <ul className="mt-2 space-y-0.5">
                  {g.sections.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => setActiveId(s.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                          s.id === activeId ? "bg-ink text-white" : "text-ink/80 hover:bg-white"
                        }`}
                      >
                        {s.label}
                        {isDirty(s) && (
                          <span className="size-2 shrink-0 rounded-full bg-brand" title="Alterado, ainda não publicado" />
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        {/* editor da seção */}
        <main className="min-w-0">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-black/5 pb-5">
              <div>
                <h1 className="font-display text-2xl font-semibold">{active.label}</h1>
                {active.note && <p className="mt-1 max-w-xl text-sm text-muted">{active.note}</p>}
              </div>
              {active.view && (
                <a
                  href={active.view}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-lg border border-black/10 px-3 py-1.5 text-sm text-ink/70 transition hover:border-ink/30 hover:text-ink"
                >
                  Ver no site ↗
                </a>
              )}
            </div>

            <p className="mt-5 rounded-lg bg-navy/[0.06] px-4 py-3 text-xs leading-relaxed text-navy">
              <b>Dica:</b> escreva <code className="rounded bg-white px-1">**assim**</code> para destacar uma parte do
              texto (vermelho nos títulos, negrito nos parágrafos). Nos títulos, Enter quebra a linha.
            </p>

            <div className="mt-6">
              {Array.isArray(sectionValue) ? (
                <ObjectFields
                  key={active.id}
                  value={{ [active.key]: sectionValue }}
                  path={[]}
                  onChange={(v) => updateSection(v[active.key])}
                  ctx={ctx}
                />
              ) : (
                <ObjectFields
                  key={active.id}
                  value={sectionValue as Record<string, never>}
                  path={[]}
                  onChange={updateSection}
                  ctx={ctx}
                />
              )}
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-muted">
            As alterações ficam guardadas aqui até você clicar em <b>Publicar alterações</b>. Você pode editar várias
            seções e publicar tudo de uma vez.
          </p>
        </main>
      </div>
    </div>
  );
}

function StatusPill({ status, dirty }: { status: Status; dirty: boolean }) {
  const base = "rounded-full px-3 py-1 text-xs font-medium";
  switch (status.kind) {
    case "publishing":
      return <span className={`${base} bg-surface text-ink/70`}>Enviando…</span>;
    case "deploying":
      return (
        <span className={`${base} flex items-center gap-2 bg-amber-100 text-amber-800`}>
          <span className="size-2 animate-pulse rounded-full bg-amber-500" />
          Publicado! Atualizando o site (1–3 min)…
        </span>
      );
    case "live":
      return (
        <span className={`${base} bg-success/10 text-success`}>
          ✓ Site atualizado{" "}
          <a href="/" target="_blank" rel="noopener noreferrer" className="underline">
            ver
          </a>
        </span>
      );
    case "slow":
      return <span className={`${base} bg-surface text-ink/70`}>Enviado. Deve aparecer no site em alguns minutos.</span>;
    case "saved-local":
      return <span className={`${base} bg-success/10 text-success`}>✓ Salvo nos arquivos locais</span>;
    case "error":
      return (
        <span role="alert" className={`${base} max-w-md bg-brand/10 text-brand`}>
          {status.message}
        </span>
      );
    default:
      return dirty ? <span className={`${base} bg-brand/10 text-brand`}>Alterações não publicadas</span> : null;
  }
}
