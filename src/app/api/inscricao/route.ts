/**
 * Recebe as inscrições do formulário da página principal e grava na planilha do Google.
 *
 * A planilha é alimentada por um Apps Script publicado como "App da Web" (passo a passo em
 * docs/inscricoes-google-planilhas.md). O endereço e a senha dele ficam só no servidor:
 *   INSCRICOES_WEBHOOK_URL   = https://script.google.com/macros/s/…/exec
 *   INSCRICOES_WEBHOOK_TOKEN = a mesma senha escrita no script
 *
 * Dois tipos de envio:
 *   { tipo: "inscricao", nome, whatsapp, turma, momento, … } → cria uma linha (com data e hora)
 *   { tipo: "whatsapp", id }                                 → marca que a pessoa clicou em "Abrir o WhatsApp"
 */

const MAX = 120;
const clean = (v: unknown, max = MAX) =>
  String(v ?? "")
    .replace(/[\u0000-\u001f]/g, " ")
    .trim()
    .slice(0, max);

/** Evita que um valor vire fórmula ao entrar na planilha (=, +, -, @). */
const safeCell = (v: string) => (/^[=+\-@]/.test(v) ? `'${v}` : v);

function nowSaoPaulo() {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "medium",
  }).format(new Date());
}

async function sendToSheet(payload: Record<string, string>) {
  const url = process.env.INSCRICOES_WEBHOOK_URL;
  if (!url) {
    console.warn("[inscricao] INSCRICOES_WEBHOOK_URL não configurada; dado não gravado:", payload);
    return false;
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      // text/plain evita a checagem extra (preflight) e o Apps Script lê igual
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...payload, token: process.env.INSCRICOES_WEBHOOK_TOKEN ?? "" }),
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    if (!res.ok || !body?.ok) {
      console.error("[inscricao] planilha recusou o envio", res.status, body, payload);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[inscricao] falha ao gravar na planilha", err, payload);
    return false;
  }
}

export async function POST(request: Request) {
  let data: Record<string, unknown>;
  try {
    data = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, error: "Envio inválido." }, { status: 400 });
  }

  // clique em "Abrir o WhatsApp" depois do envio
  if (data.tipo === "whatsapp") {
    const id = clean(data.id, 40);
    if (!/^[a-z0-9-]{8,40}$/i.test(id)) return Response.json({ ok: false }, { status: 400 });
    await sendToSheet({ tipo: "whatsapp", id });
    return Response.json({ ok: true });
  }

  // campo escondido: só robôs preenchem
  if (clean(data.website)) return Response.json({ ok: true, saved: true, id: crypto.randomUUID() });

  const nome = clean(data.nome);
  const whatsapp = clean(data.whatsapp, 30);
  const turma = clean(data.turma);
  const momento = clean(data.momento);
  const digits = whatsapp.replace(/\D/g, "");

  if (nome.length < 3 || !turma || !momento || digits.length < 10 || digits.length > 13) {
    return Response.json({ ok: false, error: "Confira os campos e tente de novo." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const phone = digits.length <= 11 ? `55${digits}` : digits;
  const saved = await sendToSheet({
    tipo: "inscricao",
    id,
    dataHora: nowSaoPaulo(),
    nome: safeCell(nome),
    whatsapp: safeCell(whatsapp),
    linkWhatsapp: `https://wa.me/${phone}`,
    turma: safeCell(turma),
    momento: safeCell(momento),
    utm_source: safeCell(clean(data.utm_source)),
    utm_medium: safeCell(clean(data.utm_medium)),
    utm_campaign: safeCell(clean(data.utm_campaign)),
    utm_content: safeCell(clean(data.utm_content)),
    utm_term: safeCell(clean(data.utm_term)),
    pagina: safeCell(clean(data.pagina, 300)),
  });

  return Response.json({ ok: true, saved, id });
}
