import { NextResponse } from "next/server";

interface Payload {
  kind?: "order" | "workshop";
  name?: string; phone?: string; email?: string;
  delivery?: string; address?: string; comment?: string;
  lines?: { id: string; glaze: string; qty: number }[];
  sessionId?: string; seat?: number;
}

export async function POST(req: Request) {
  let b: Payload;
  try { b = (await req.json()) as Payload; } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  const errors: string[] = [];
  if (!b.name || b.name.trim().length < 2) errors.push("name");
  const digits = (b.phone ?? "").replace(/\D/g, "");
  if (digits.length < 9 || digits.length > 15) errors.push("phone");

  if (b.kind === "workshop") {
    if (!b.sessionId) errors.push("sessionId");
    if (typeof b.seat !== "number") errors.push("seat");
  } else {
    if (!b.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.email)) errors.push("email");
    if (!b.lines || b.lines.length === 0) errors.push("lines");
    if (b.delivery && b.delivery !== "pickup" && (!b.address || b.address.trim().length < 5)) errors.push("address");
  }
  if (errors.length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  // TODO: подключите отправку в CRM, Telegram-бот или почту здесь.
  console.log("Новая заявка:", b);
  const id = (b.kind === "workshop" ? "МК-" : "ОБ-") + Math.floor(1000 + Math.random() * 9000);
  return NextResponse.json({ ok: true, id });
}
