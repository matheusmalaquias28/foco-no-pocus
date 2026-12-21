"use client";

import { useRef, useState } from "react";
import {
  HELP,
  HIDDEN_KEYS,
  IMAGE_KEYS,
  OPTIONAL_IMAGE_KEYS,
  LONG_KEYS,
  SELECT_OPTIONS,
  labelFor,
  type SectionDef,
} from "./schema";

export type Path = (string | number)[];
type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
type Obj = { [k: string]: Json };

export type FieldCtx = {
  section: SectionDef;
  /** Prévia das imagens enviadas nesta sessão (caminho → data URL). */
  previews: Record<string, string>;
  addImage: (path: string, dataUrl: string) => void;
  /** Item modelo para "Adicionar" quando a lista está vazia. */
  template: (path: Path) => Json | undefined;
};

const inputCls =
  "w-full rounded-lg border border-black/15 bg-white px-3 py-2 text-[15px] outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);

const isWhatsappLink = (v: Json | undefined) => typeof v === "string" && (!v.trim() || v.trim().toLowerCase() === "whatsapp");

/* ---------------- objeto ---------------- */

export function ObjectFields({
  value,
  path,
  onChange,
  ctx,
}: {
  value: Obj;
  path: Path;
  onChange: (v: Obj) => void;
  ctx: FieldCtx;
}) {
  const entries = Object.entries(value).filter(([k]) => !HIDDEN_KEYS.has(k));
  return (
    <div className="space-y-5">
      {entries.map(([k, v]) => {
        // a mensagem do WhatsApp só faz sentido quando o botão aponta para o WhatsApp
        if (k === "message" && "link" in value && !isWhatsappLink(value.link)) return null;
        const set = (nv: Json) => onChange({ ...value, [k]: nv });

        if (Array.isArray(v)) {
          return (
            <Group key={k} label={labelFor(k)}>
              <ArrayField value={v} k={k} path={[...path, k]} onChange={set} ctx={ctx} />
            </Group>
          );
        }
        if (isObj(v)) {
          return (
            <Group key={k} label={labelFor(k)} boxed>
              <ObjectFields value={v} path={[...path, k]} onChange={set} ctx={ctx} />
            </Group>
          );
        }
        return (
          <Field key={k} label={labelFor(k)} help={HELP[k]} plain={IMAGE_KEYS.has(k)}>
            <Primitive
              value={v}
              k={k}
              ctx={ctx}
              onChange={set}
              onImage={(src, w, h) =>
                onChange({ ...value, [k]: src, ...("w" in value && "h" in value ? { w, h } : {}) })
              }
            />
          </Field>
        );
      })}
    </div>
  );
}

function Group({ label, boxed, children }: { label: string; boxed?: boolean; children: React.ReactNode }) {
  return (
    <fieldset className={`min-w-0 ${boxed ? "rounded-xl border border-black/10 bg-black/[0.015] p-4" : ""}`}>
      <legend className="mb-2 px-0.5 text-sm font-semibold text-ink">{label}</legend>
      {children}
    </fieldset>
  );
}

function Field({
  label,
  help,
  plain,
  children,
}: {
  label: string;
  help?: string;
  /** Sem <label> em volta (campos com botões, como imagem). */
  plain?: boolean;
  children: React.ReactNode;
}) {
  const Tag = plain ? "div" : "label";
  return (
    <Tag className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink/80">{label}</span>
      {children}
      {help && <span className="mt-1 block text-xs text-muted">{help}</span>}
    </Tag>
  );
}

/* ---------------- valores simples ---------------- */

function Primitive({
  value,
  k,
  ctx,
  onChange,
  onImage,
}: {
  value: Json;
  k: string;
  ctx: FieldCtx;
  onChange: (v: Json) => void;
  onImage?: (src: string, w: number, h: number) => void;
}) {
  if (typeof value === "boolean") {
    return (
      <span className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
          className="size-5 accent-brand"
        />
        <span className="text-sm text-muted">{value ? "Sim" : "Não"}</span>
      </span>
    );
  }

  const options = k === "icon" ? ctx.section.icons : SELECT_OPTIONS[k];
  if (options) {
    return (
      <select
        value={String(value ?? "")}
        onChange={(e) => onChange(typeof value === "number" ? Number(e.target.value) : e.target.value)}
        className={inputCls}
      >
        {Object.entries(options).map(([v, label]) => (
          <option key={v} value={v}>
            {label}
          </option>
        ))}
      </select>
    );
  }

  if (typeof value === "number") {
    return <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))} className={inputCls} />;
  }

  const str = String(value ?? "");

  if (IMAGE_KEYS.has(k)) {
    return (
      <ImageField
        value={str}
        ctx={ctx}
        optional={OPTIONAL_IMAGE_KEYS.has(k)}
        onChange={(src, w, h) => (onImage ? onImage(src, w, h) : onChange(src))}
      />
    );
  }

  if (k === "dateISO") {
    return <input type="date" value={str} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
  }

  if (LONG_KEYS.has(k) || str.length > 70 || str.includes("\n")) {
    return (
      <textarea
        value={str}
        rows={Math.min(8, Math.max(2, Math.ceil(str.length / 80) + str.split("\n").length - 1))}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputCls} resize-y leading-relaxed [field-sizing:content]`}
      />
    );
  }

  return <input type="text" value={str} onChange={(e) => onChange(e.target.value)} className={inputCls} />;
}

/* ---------------- listas ---------------- */

function itemTitle(item: Json, i: number) {
  if (typeof item === "string") return item;
  if (isObj(item)) {
    for (const key of ["title", "name", "q", "label", "city", "quote", "text", "wrong", "day", "alt"]) {
      const v = item[key];
      if (typeof v === "string" && v.trim()) {
        const t = v.replace(/\*\*/g, "");
        if (key === "city" && typeof item.dateISO === "string") return `${t} · ${item.dateISO.split("-").reverse().join("/")}`;
        if (key === "day") return `Dia ${t}`;
        return t;
      }
    }
  }
  return isObj(item) && "quote" in item ? `Espaço livre ${i + 1}` : `Item ${i + 1}`;
}

/** Item vazio no formato do modelo (mantém imagens, ícones e opções para não quebrar o site). */
function blankFrom(sample: Json): Json {
  if (typeof sample === "string") return "";
  if (typeof sample === "number") return sample;
  if (typeof sample === "boolean") return false;
  if (Array.isArray(sample)) return sample.length && isObj(sample[0]) ? [blankFrom(sample[0])] : [];
  if (isObj(sample)) {
    const out: Obj = {};
    for (const [k, v] of Object.entries(sample)) {
      const keep =
        (IMAGE_KEYS.has(k) && !OPTIONAL_IMAGE_KEYS.has(k)) || HIDDEN_KEYS.has(k) || k === "icon" || k === "kind" || k === "variant" || k === "status" || k === "link";
      if (k === "dateISO") out[k] = new Date().toISOString().slice(0, 10);
      else out[k] = keep ? v : blankFrom(v);
    }
    return out;
  }
  return null;
}

function ArrayField({
  value,
  k,
  path,
  onChange,
  ctx,
}: {
  value: Json[];
  k: string;
  path: Path;
  onChange: (v: Json[]) => void;
  ctx: FieldCtx;
}) {
  const sample = value[0] ?? ctx.template(path);
  const objects = isObj(sample);

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (i: number) => {
    if (!confirm(`Remover “${itemTitle(value[i], i).slice(0, 60)}”?`)) return;
    onChange(value.filter((_, idx) => idx !== i));
  };
  const add = () => onChange([...value, sample === undefined ? "" : blankFrom(sample)]);
  const setAt = (i: number, v: Json) => onChange(value.map((x, idx) => (idx === i ? v : x)));

  return (
    <div className="space-y-2">
      {value.map((item, i) =>
        objects && isObj(item) ? (
          <details
            key={i}
            open={value.length <= 3}
            className="group rounded-xl border border-black/10 bg-white open:shadow-sm"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-md bg-surface text-xs font-semibold text-ink/60">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{itemTitle(item, i)}</span>
              <ItemButtons i={i} total={value.length} move={move} remove={remove} />
              <span className="text-ink/40 transition group-open:rotate-90" aria-hidden="true">
                ›
              </span>
            </summary>
            <div className="border-t border-black/5 p-4">
              <ObjectFields value={item} path={[...path, i]} onChange={(v) => setAt(i, v)} ctx={ctx} />
            </div>
          </details>
        ) : (
          <div key={i} className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <Primitive value={item} k={k} ctx={ctx} onChange={(v) => setAt(i, v)} />
            </div>
            <ItemButtons i={i} total={value.length} move={move} remove={remove} />
          </div>
        ),
      )}
      <button
        type="button"
        onClick={add}
        className="w-full rounded-xl border border-dashed border-black/20 py-2.5 text-sm font-medium text-ink/70 transition hover:border-brand hover:text-brand"
      >
        + Adicionar
      </button>
    </div>
  );
}

function ItemButtons({
  i,
  total,
  move,
  remove,
}: {
  i: number;
  total: number;
  move: (i: number, dir: -1 | 1) => void;
  remove: (i: number) => void;
}) {
  const btn =
    "grid size-8 place-items-center rounded-lg text-ink/50 transition hover:bg-surface hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent";
  const stop = (fn: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };
  return (
    <span className="flex shrink-0 items-center">
      <button type="button" title="Subir" disabled={i === 0} onClick={stop(() => move(i, -1))} className={btn}>
        ↑
      </button>
      <button type="button" title="Descer" disabled={i === total - 1} onClick={stop(() => move(i, 1))} className={btn}>
        ↓
      </button>
      <button
        type="button"
        title="Remover"
        onClick={stop(() => remove(i))}
        className={`${btn} hover:!bg-brand/10 hover:!text-brand`}
      >
        ✕
      </button>
    </span>
  );
}

/* ---------------- imagens ---------------- */

function slugify(name: string) {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "imagem"
  );
}

/** Reduz para no máx. 1920 px e converte para WebP no próprio navegador (site leve, upload rápido). */
async function processImage(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  if (!blob) throw new Error("Não foi possível processar a imagem.");
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/jpeg" ? "jpg" : "png";
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
  return { dataUrl, w, h, ext };
}

function ImageField({
  value,
  ctx,
  optional = false,
  onChange,
}: {
  value: string;
  ctx: FieldCtx;
  /** Pode ficar sem imagem (mostra o botão "Remover"). */
  optional?: boolean;
  onChange: (src: string, w: number, h: number) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const src = ctx.previews[value] ?? value;
  const isNew = value in ctx.previews;

  async function handle(file: File | undefined) {
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) return setError("Escolha um arquivo de imagem (JPG, PNG ou WebP).");
    if (file.size > 25 * 1024 * 1024) return setError("Imagem muito grande (máx. 25 MB).");
    setBusy(true);
    try {
      const { dataUrl, w, h, ext } = await processImage(file);
      const path = `/img/uploads/${slugify(file.name)}-${Date.now().toString(36)}.${ext}`;
      ctx.addImage(path, dataUrl);
      onChange(path, w, h);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao processar a imagem.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div
      className="flex items-center gap-4 rounded-xl border border-black/10 bg-white p-3"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handle(e.dataTransfer.files[0]);
      }}
    >
      <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:16px_16px]">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="max-h-full max-w-full object-contain" />
        ) : (
          <span className="text-xs text-muted">sem imagem</span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs text-muted">{value || "—"}</span>
        {isNew && <span className="mt-1 inline-block rounded bg-brand/10 px-1.5 py-0.5 text-[11px] font-medium text-brand">nova, ainda não publicada</span>}
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className="mt-2 block rounded-lg bg-ink px-3 py-1.5 text-sm text-white transition hover:bg-neutral-800 disabled:opacity-60"
        >
          {busy ? "Processando…" : value ? "Trocar imagem" : "Enviar imagem"}
        </button>
        {optional && value && !busy && (
          <button
            type="button"
            onClick={() => onChange("", 0, 0)}
            className="mt-1 block text-xs text-muted underline underline-offset-2 hover:text-brand"
          >
            Remover imagem
          </button>
        )}
        {error && <span className="mt-1 block text-xs text-brand">{error}</span>}
      </span>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => handle(e.target.files?.[0])}
      />
    </div>
  );
}
