import { NextResponse } from "next/server";
import { getTree, listOrders, listVideos, setOrderStatus, setVideoStatus } from "@/lib/store";
import { bad, isAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  if (!(await isAdmin(req))) return bad("Clave incorrecta", 401);
  const [orders, videos] = await Promise.all([listOrders(), listVideos()]);
  const names: Record<string, string> = {};
  for (const id of new Set([...orders, ...videos].map((x) => x.treeId))) names[id] = (await getTree(id))?.name || "?";
  return NextResponse.json({ orders, videos, names });
}

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return bad("Clave incorrecta", 401);
  const { type, id, status } = await req.json().catch(() => ({}));
  if (status !== "approved" && status !== "rejected") return bad("Estado no válido");
  const r = type === "video" ? await setVideoStatus(id, status) : await setOrderStatus(id, status);
  if (!r) return bad("No encontrado o ya revisado", 404);
  return NextResponse.json({ ok: true });
}
