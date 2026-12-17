import { NextResponse } from "next/server";
import { getTree, submitVideo } from "@/lib/store";
import { bad, isOwner } from "@/lib/auth";

export async function POST(req: Request) {
  const { treeId, url } = await req.json().catch(() => ({}));
  const tree = await getTree(String(treeId || ""));
  if (!tree) return bad("Árbol no encontrado", 404);
  if (!(await isOwner(tree))) return bad("No autorizado", 401);
  const u = String(url || "").trim();
  if (!/^https:\/\/([a-z0-9-]+\.)*(tiktok\.com|instagram\.com|youtube\.com|youtu\.be)\//i.test(u))
    return bad("Pega un enlace de TikTok, Instagram o YouTube");
  await submitVideo(tree.id, u.slice(0, 300));
  return NextResponse.json({ ok: true });
}
