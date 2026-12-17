import { NextResponse } from "next/server";
import { LIMITS } from "@/lib/config";
import { createOrder, getTree, rateLimit } from "@/lib/store";
import { bad, clientIp } from "@/lib/auth";

// Registra un pago por Yape/Plin. Queda "pendiente" hasta que lo apruebes en /admin.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const tree = await getTree(String(b.treeId || ""));
  if (!tree) return bad("Árbol no encontrado", 404);
  const kind = b.kind === "pro" ? "pro" : "gift";
  const from = String(b.from || "").trim().slice(0, LIMITS.authorMax);
  const opCode = String(b.opCode || "").trim().slice(0, 40);
  if (!from) return bad("Escribe tu nombre");
  if (opCode.length < 4) return bad("Escribe el número de operación");
  if (!(await rateLimit(`order:${await clientIp()}`, 10, 3600))) return bad("Demasiados intentos", 429);
  try {
    const order = await createOrder({ treeId: tree.id, kind, giftId: b.giftId, from, opCode });
    return NextResponse.json({ id: order.id, status: order.status });
  } catch (e) {
    return bad((e as Error).message);
  }
}
