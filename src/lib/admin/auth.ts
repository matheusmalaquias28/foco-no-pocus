import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Login do painel: usuário único, senha em ADMIN_PASSWORD.
 * A sessão é um cookie assinado (HMAC) com validade, sem banco de dados.
 * Trocar a senha (ou ADMIN_SESSION_SECRET) derruba todas as sessões abertas.
 */

const COOKIE = "fnp_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 dias

function secret() {
  const base = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (!base) throw new Error("ADMIN_PASSWORD não configurada");
  return `fnp-admin:${base}`;
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function passwordMatches(input: string) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  return safeEqual(input, password);
}

export async function createSession() {
  const value = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${value}.${sign(value)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function isAuthenticated() {
  if (!adminConfigured()) return false;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return false;
  const [value, signature] = token.split(".");
  if (!value || !signature || !safeEqual(signature, sign(value))) return false;
  return Number(value) > Date.now();
}
