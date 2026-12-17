import { NextResponse } from "next/server";
import { LIMITS } from "@/lib/config";
import { createTree, rateLimit } from "@/lib/store";
import { bad, clientIp, setOwnerCookie } from "@/lib/auth";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, LIMITS.nameMax);
  if (!name) return bad("Escribe tu nombre");
  if (!(await rateLimit(`create:${await clientIp()}`, 10, 3600))) return bad("Demasiados árboles, prueba más tarde", 429);
  const { tree, code } = await createTree(name);
  return setOwnerCookie(NextResponse.json({ id: tree.id, code }), tree.id, code);
}
