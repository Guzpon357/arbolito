import { NextResponse } from "next/server";
import { deleteMessage, getTree } from "@/lib/store";
import { bad, isOwner } from "@/lib/auth";

// El dueño puede quitar un adorno (moderación).
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string; mid: string }> }) {
  const { id, mid } = await params;
  const tree = await getTree(id);
  if (!tree) return bad("Árbol no encontrado", 404);
  if (!(await isOwner(tree))) return bad("No autorizado", 401);
  await deleteMessage(id, mid);
  return NextResponse.json({ ok: true });
}
