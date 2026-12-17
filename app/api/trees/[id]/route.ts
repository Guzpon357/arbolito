import { NextResponse } from "next/server";
import { isUnlocked, SCENES, TOPPERS, TREE_STYLES, LIMITS, type TreeLook } from "@/lib/config";
import { buildView, getMessages, getTree, isPro, saveTree, updateLook } from "@/lib/store";
import { bad, isOwner } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const tree = await getTree((await params).id);
  if (!tree) return bad("Árbol no encontrado", 404);
  return NextResponse.json(await buildView(tree, await isOwner(tree)), { headers: { "Cache-Control": "no-store" } });
}

// Solo el dueño: cambiar estilo o escribir a su "yo del futuro".
export async function PATCH(req: Request, { params }: Ctx) {
  const tree = await getTree((await params).id);
  if (!tree) return bad("Árbol no encontrado", 404);
  if (!(await isOwner(tree))) return bad("No autorizado", 401);
  const body = await req.json().catch(() => ({}));

  if (typeof body.future === "string") {
    const text = body.future.trim().slice(0, LIMITS.futureMax);
    tree.future = text ? { text, at: Date.now() } : undefined;
    await saveTree(tree);
  }

  if (body.look) {
    const count = (await getMessages(tree.id)).length;
    const pro = isPro(tree);
    const l = body.look as Partial<TreeLook>;
    const next: Partial<TreeLook> = {};
    const check = <T extends { id: string; unlock: number | "pro" }>(list: T[], id?: string) => {
      const s = list.find((x) => x.id === id);
      return s && isUnlocked(s.unlock, count, pro);
    };
    if (l.tree && check(TREE_STYLES, l.tree)) next.tree = l.tree;
    if (l.scene && check(SCENES, l.scene)) next.scene = l.scene;
    if (l.topper && check(TOPPERS, l.topper)) next.topper = l.topper;
    if (typeof l.train === "boolean") next.train = l.train;
    await updateLook(tree, next);
  }
  return NextResponse.json(await buildView(tree, true));
}
