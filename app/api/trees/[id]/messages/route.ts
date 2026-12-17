import { NextResponse } from "next/server";
import { LIMITS, ORNAMENTS, type OrnamentId } from "@/lib/config";
import { addMessage, getMessages, getTree, rateLimit } from "@/lib/store";
import { bad, clientIp } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const tree = await getTree((await params).id);
  if (!tree) return bad("Árbol no encontrado", 404);
  if (Date.now() >= tree.revealAt) return bad("Este árbol ya no recibe mensajes");
  const body = await req.json().catch(() => ({}));
  const author = String(body.author || "").trim().slice(0, LIMITS.authorMax);
  const text = String(body.text || "").trim().slice(0, LIMITS.textMax);
  const ornament = String(body.ornament || "") as OrnamentId;
  if (!author) return bad("Escribe tu nombre");
  if (!text) return bad("Escribe un mensaje");
  if (!ORNAMENTS.some((o) => o.id === ornament)) return bad("Elige un adorno");
  if ((await getMessages(tree.id)).length >= LIMITS.messagesPerTree) return bad("Este árbol ya está lleno");
  if (!(await rateLimit(`msg:${await clientIp()}`, LIMITS.messagesPerIpPerHour, 3600)))
    return bad("Has colgado muchos mensajes, espera un poco", 429);
  const msg = await addMessage(tree.id, { author, text, ornament });
  return NextResponse.json({ id: msg.id });
}
