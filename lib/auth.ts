import "server-only";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { hashCode, normalizeCode } from "./store";
import type { Tree } from "./types";

const cookieName = (treeId: string) => `arb_${treeId}`;

export async function isOwner(tree: Tree) {
  const c = (await cookies()).get(cookieName(tree.id))?.value;
  return !!c && hashCode(c) === tree.codeHash;
}

export function setOwnerCookie(res: NextResponse, treeId: string, code: string) {
  res.cookies.set(cookieName(treeId), normalizeCode(code), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 400,
    path: "/",
  });
  return res;
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "local";
}

export async function isAdmin(req: Request) {
  const key = req.headers.get("x-admin-key") || "";
  return !!process.env.ADMIN_KEY && key === process.env.ADMIN_KEY;
}

export const bad = (msg: string, status = 400) => NextResponse.json({ error: msg }, { status });
