import { Suspense } from "react";
import { connection } from "next/server";
import { adminConfigured, isAuthenticated } from "@/lib/admin/auth";
import { readContent, storageMode } from "@/lib/admin/storage";
import { AdminEditor } from "./AdminEditor";
import { LoginForm } from "./LoginForm";

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="grid min-h-svh place-items-center text-muted">Carregando…</p>}>
      <Gate />
    </Suspense>
  );
}

async function Gate() {
  await connection();

  if (!adminConfigured()) {
    return (
      <Notice title="Painel não configurado">
        Defina a variável de ambiente <code>ADMIN_PASSWORD</code> e faça um novo deploy.
      </Notice>
    );
  }

  if (!(await isAuthenticated())) return <LoginForm />;

  const mode = storageMode();
  if (mode === "none") {
    return (
      <Notice title="Publicação não configurada">
        Defina <code>GITHUB_TOKEN</code> e <code>GITHUB_REPO</code> nas variáveis de ambiente da Vercel para o painel
        conseguir salvar as alterações.
      </Notice>
    );
  }

  const content = await readContent().catch((e: unknown) => (e instanceof Error ? e : new Error(String(e))));
  if (content instanceof Error) {
    return <Notice title="Não foi possível carregar o conteúdo">{content.message}</Notice>;
  }
  return <AdminEditor initial={content} mode={mode} />;
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh place-items-center px-5">
      <div className="max-w-md rounded-2xl bg-white p-8 shadow-sm ring-1 ring-black/5">
        <h1 className="font-display text-2xl font-semibold">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted [&_code]:rounded [&_code]:bg-surface [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-ink">
          {children}
        </p>
      </div>
    </div>
  );
}
