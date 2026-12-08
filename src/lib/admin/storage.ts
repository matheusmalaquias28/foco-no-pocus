import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Onde o conteúdo é lido e gravado, sem banco de dados:
 * - "github": com GITHUB_TOKEN, cada publicação vira um commit no repositório e a Vercel faz o deploy sozinha.
 * - "local":  em desenvolvimento (npm run dev) sem token, grava direto nos arquivos do projeto.
 * - "none":   em produção sem token não há onde gravar; o painel mostra como configurar.
 */

export type ContentFile = "site" | "vsl";
export type StorageMode = "github" | "local" | "none";

export const CONTENT_PATHS: Record<ContentFile, string> = {
  site: "src/data/site.json",
  vsl: "src/data/vsl.json",
};

export type FileToPublish = { path: string; content: string; encoding: "utf-8" | "base64" };

export function storageMode(): StorageMode {
  if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) return "github";
  if (process.env.NODE_ENV !== "production") return "local";
  return "none";
}

const branch = () => process.env.GITHUB_BRANCH || "main";

async function gh<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPO}${endpoint}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "site-admin-panel",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    const err = new Error(`GitHub ${res.status}: ${body.slice(0, 300)}`) as Error & { status: number };
    err.status = res.status;
    throw err;
  }
  return res.json() as Promise<T>;
}

export async function readContent(): Promise<Record<ContentFile, unknown>> {
  const mode = storageMode();
  const entries = await Promise.all(
    (Object.keys(CONTENT_PATHS) as ContentFile[]).map(async (file) => {
      const filePath = CONTENT_PATHS[file];
      let text: string;
      if (mode === "github") {
        const data = await gh<{ content: string }>(
          `/contents/${filePath}?ref=${encodeURIComponent(branch())}`,
        );
        text = Buffer.from(data.content, "base64").toString("utf-8");
      } else {
        text = await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), filePath), "utf-8");
      }
      return [file, JSON.parse(text)] as const;
    }),
  );
  return Object.fromEntries(entries) as Record<ContentFile, unknown>;
}

/** Grava os arquivos. No modo GitHub faz um único commit com tudo (JSON + imagens novas). */
export async function publishFiles(files: FileToPublish[], message: string): Promise<{ sha: string | null }> {
  const mode = storageMode();
  if (mode === "none") throw new Error("Publicação não configurada (faltam GITHUB_TOKEN e GITHUB_REPO).");

  if (mode === "local") {
    for (const f of files) {
      // modo local só existe em desenvolvimento
      const target = path.join(/*turbopackIgnore: true*/ process.cwd(), f.path);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, Buffer.from(f.content, f.encoding === "base64" ? "base64" : "utf-8"));
    }
    return { sha: null };
  }

  const blobs = await Promise.all(
    files.map(async (f) => {
      const blob = await gh<{ sha: string }>("/git/blobs", {
        method: "POST",
        body: JSON.stringify({ content: f.content, encoding: f.encoding }),
      });
      return { path: f.path, mode: "100644", type: "blob", sha: blob.sha };
    }),
  );

  // tenta de novo uma vez se alguém tiver feito push no meio do caminho
  for (let attempt = 0; attempt < 2; attempt++) {
    const ref = await gh<{ object: { sha: string } }>(`/git/ref/heads/${branch()}`);
    const parent = await gh<{ tree: { sha: string } }>(`/git/commits/${ref.object.sha}`);
    const tree = await gh<{ sha: string }>("/git/trees", {
      method: "POST",
      body: JSON.stringify({ base_tree: parent.tree.sha, tree: blobs }),
    });
    const commit = await gh<{ sha: string }>("/git/commits", {
      method: "POST",
      body: JSON.stringify({ message, tree: tree.sha, parents: [ref.object.sha] }),
    });
    try {
      await gh(`/git/refs/heads/${branch()}`, {
        method: "PATCH",
        body: JSON.stringify({ sha: commit.sha, force: false }),
      });
      return { sha: commit.sha };
    } catch (e) {
      if ((e as { status?: number }).status !== 422 || attempt === 1) throw e;
    }
  }
  throw new Error("Não foi possível publicar.");
}

export type DeployState = "pending" | "success" | "failure";

/** Situação do deploy do commit, pelos status que a Vercel registra no GitHub. */
export async function commitDeployState(sha: string): Promise<{ state: DeployState; url: string | null }> {
  const data = await gh<{
    state: string;
    total_count: number;
    statuses: { state: string; context: string; target_url: string | null }[];
  }>(`/commits/${sha}/status`);
  if (!data.total_count) return { state: "pending", url: null };
  const vercel = data.statuses.find((s) => s.context.toLowerCase().includes("vercel")) ?? data.statuses[0];
  const state: DeployState =
    vercel.state === "success" ? "success" : vercel.state === "pending" ? "pending" : "failure";
  return { state, url: vercel.target_url };
}
