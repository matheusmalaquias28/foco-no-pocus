"use server";

import { redirect } from "next/navigation";
import siteBase from "@/data/site.json";
import vslBase from "@/data/vsl.json";
import { createSession, destroySession, isAuthenticated, passwordMatches } from "@/lib/admin/auth";
import {
  CONTENT_PATHS,
  commitDeployState,
  publishFiles,
  storageMode,
  type ContentFile,
  type DeployState,
  type FileToPublish,
} from "@/lib/admin/storage";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    await new Promise((r) => setTimeout(r, 800)); // freia tentativas em sequência
    return { error: "Senha incorreta." };
  }
  await createSession();
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin");
}

export type PublishPayload = {
  content: Partial<Record<ContentFile, string>>;
  images: { path: string; base64: string }[];
};

export type PublishResult =
  | { ok: true; mode: "github" | "local"; sha: string | null }
  | { ok: false; error: string };

const BASE: Record<ContentFile, Record<string, unknown>> = { site: siteBase, vsl: vslBase };
const IMAGE_PATH = /^\/img\/uploads\/[a-z0-9][a-z0-9-]{0,80}\.(webp|jpe?g|png)$/;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** Confere se o JSON tem as mesmas seções que o site espera (evita apagar uma seção inteira por engano). */
function validateContent(file: ContentFile, text: string) {
  const parsed = JSON.parse(text) as unknown;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error(`Conteúdo inválido (${file}).`);
  const expected = Object.keys(BASE[file]).sort().join(",");
  const got = Object.keys(parsed).sort().join(",");
  if (expected !== got) throw new Error(`Estrutura inesperada em ${file}. Recarregue o painel e tente de novo.`);
  return `${JSON.stringify(parsed, null, 2)}\n`;
}

export async function publish(payload: PublishPayload): Promise<PublishResult> {
  if (!(await isAuthenticated())) return { ok: false, error: "Sessão expirada. Entre de novo." };
  if (storageMode() === "none") {
    return { ok: false, error: "Publicação não configurada no servidor (GITHUB_TOKEN / GITHUB_REPO)." };
  }

  try {
    const files: FileToPublish[] = [];
    for (const file of Object.keys(payload.content) as ContentFile[]) {
      if (!(file in CONTENT_PATHS)) continue;
      const text = payload.content[file];
      if (typeof text !== "string") continue;
      files.push({ path: CONTENT_PATHS[file], content: validateContent(file, text), encoding: "utf-8" });
    }

    for (const img of payload.images) {
      if (!IMAGE_PATH.test(img.path)) throw new Error(`Nome de imagem inválido: ${img.path}`);
      const bytes = Buffer.byteLength(img.base64, "base64");
      if (bytes > MAX_IMAGE_BYTES) throw new Error("Imagem grande demais (máx. 8 MB).");
      files.push({ path: `public${img.path}`, content: img.base64, encoding: "base64" });
    }

    if (!files.length) return { ok: false, error: "Nada para publicar." };

    const changed = Object.keys(payload.content).join(" e ");
    const message = `conteúdo: atualização pelo painel (${changed || "imagens"})`;
    const { sha } = await publishFiles(files, message);
    return { ok: true, mode: storageMode() === "github" ? "github" : "local", sha };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Erro ao publicar." };
  }
}

export async function deployStatus(sha: string): Promise<{ state: DeployState; url: string | null } | null> {
  if (!(await isAuthenticated()) || storageMode() !== "github" || !/^[0-9a-f]{40}$/.test(sha)) return null;
  try {
    return await commitDeployState(sha);
  } catch {
    return null;
  }
}
