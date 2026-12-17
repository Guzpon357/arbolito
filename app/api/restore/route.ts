import { NextResponse } from "next/server";
import { normalizeCode, rateLimit, treeIdForCode } from "@/lib/store";
import { bad, clientIp, setOwnerCookie } from "@/lib/auth";

export async function POST(req: Request) {
  if (!(await rateLimit(`restore:${await clientIp()}`, 20, 3600))) return bad("Demasiados intentos", 429);
  const { code } = await req.json().catch(() => ({}));
  const c = normalizeCode(String(code || ""));
  const id = c.length === 14 ? await treeIdForCode(c) : null;
  if (!id) return bad("Código no válido", 404);
  return setOwnerCookie(NextResponse.json({ id }), id, c);
}
