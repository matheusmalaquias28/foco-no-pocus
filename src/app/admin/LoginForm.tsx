"use client";

import Image from "next/image";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <div className="grid min-h-svh place-items-center px-5">
      <form action={action} className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm ring-1 ring-black/5">
        <Image src="/img/logo-dark.png" alt="Foco no POCUS" width={676} height={821} className="mx-auto h-16 w-auto" />
        <h1 className="mt-6 text-center font-display text-2xl font-semibold">Painel do site</h1>
        <p className="mt-1 text-center text-sm text-muted">Digite a senha para editar o conteúdo.</p>

        <label className="mt-8 block text-sm font-medium" htmlFor="password">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="mt-1.5 w-full rounded-lg border border-black/15 px-3.5 py-2.5 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        {state.error && (
          <p role="alert" className="mt-2 text-sm text-brand">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-6 w-full rounded-lg bg-brand py-3 font-button text-white transition hover:bg-brand-dark disabled:opacity-60"
        >
          {pending ? "Entrando…" : "Entrar"}
        </button>
      </form>
    </div>
  );
}
