import "server-only";
import crypto from "node:crypto";
import { db } from "./db";
import { DEFAULT_LOOK, GIFTS, PRO_PRICE, PRO_VIDEO_DAYS, type TreeLook } from "./config";
import type { Message, Order, Tree, TreeView, VideoSubmission } from "./types";

const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O/1/I
const rand = (n: number, alphabet = ALPHA) =>
  Array.from(crypto.randomBytes(n), (b) => alphabet[b % alphabet.length]).join("");

export const newId = (n = 8) => rand(n, "abcdefghijkmnpqrstuvwxyz23456789");
export const newAccessCode = () => `${rand(4)}-${rand(4)}-${rand(4)}`;
export const normalizeCode = (c: string) => {
  const raw = c.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return raw.length === 12 ? `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8)}` : raw;
};
export const hashCode = (c: string) => crypto.createHash("sha256").update(normalizeCode(c)).digest("hex");

/** Navidad en hora de Lima (00:00 del 25 = 05:00 UTC). Si ya pasó, la del año siguiente. */
export function computeRevealAt(now = Date.now()) {
  if (process.env.REVEAL_DATE) return new Date(process.env.REVEAL_DATE).getTime();
  const y = new Date(now).getUTCFullYear();
  const thisYear = Date.UTC(y, 11, 25, 5);
  return now < thisYear + 3 * 86400000 ? thisYear : Date.UTC(y + 1, 11, 25, 5);
}

const K = {
  tree: (id: string) => `tree:${id}`,
  msgs: (id: string) => `tree:${id}:msgs`,
  deleted: (id: string) => `tree:${id}:deleted`,
  code: (hash: string) => `code:${hash}`,
  order: (id: string) => `order:${id}`,
  orders: "orders",
  video: (id: string) => `video:${id}`,
  videos: "videos",
  treeVideo: (id: string) => `tree:${id}:video`,
};

export async function createTree(name: string) {
  const id = newId();
  const code = newAccessCode();
  const now = Date.now();
  const tree: Tree = {
    id,
    name,
    codeHash: hashCode(code),
    tag: newId(8).replace(/[0-9]/g, "x"),
    createdAt: now,
    revealAt: computeRevealAt(now),
    look: { ...DEFAULT_LOOK },
    pro: false,
    openedEarly: false,
    gifts: [],
  };
  await db.set(K.tree(id), tree);
  await db.set(K.code(tree.codeHash), id);
  return { tree, code };
}

export const getTree = (id: string) => db.get<Tree>(K.tree(id));
export const saveTree = (t: Tree) => db.set(K.tree(t.id), t);
export const treeIdForCode = (code: string) => db.get<string>(K.code(hashCode(code)));

export const isPro = (t: Tree) => t.pro || (!!t.proUntil && t.proUntil > Date.now());

export async function getMessages(id: string): Promise<Message[]> {
  const [raw, deleted] = await Promise.all([db.lrange(K.msgs(id)), db.lrange(K.deleted(id))]);
  const del = new Set(deleted);
  return raw.map((r) => JSON.parse(r) as Message).filter((m) => !del.has(m.id));
}

export async function addMessage(treeId: string, m: Omit<Message, "id" | "createdAt">) {
  const msg: Message = { ...m, id: newId(10), createdAt: Date.now() };
  await db.rpush(K.msgs(treeId), JSON.stringify(msg));
  return msg;
}

export const deleteMessage = (treeId: string, msgId: string) => db.rpush(K.deleted(treeId), msgId);

export async function buildView(tree: Tree, isOwner: boolean): Promise<TreeView> {
  const messages = await getMessages(tree.id);
  const now = Date.now();
  const revealed = now >= tree.revealAt || tree.openedEarly;
  const canRead = isOwner && revealed;
  let pendingVideo = false;
  if (isOwner) {
    const vid = await db.get<string>(K.treeVideo(tree.id));
    if (vid) pendingVideo = (await db.get<VideoSubmission>(K.video(vid)))?.status === "pending";
  }
  return {
    id: tree.id,
    name: tree.name,
    tag: tree.tag,
    look: tree.look,
    pro: isPro(tree),
    revealAt: tree.revealAt,
    revealed,
    closed: now >= tree.revealAt,
    isOwner,
    count: messages.length,
    messages: messages.map(({ text, ...m }) => (canRead ? { ...m, text } : m)),
    gifts: tree.gifts,
    future: tree.future && isOwner ? { at: tree.future.at, text: revealed ? tree.future.text : undefined } : undefined,
    pendingVideo,
  };
}

export async function updateLook(tree: Tree, look: Partial<TreeLook>) {
  tree.look = { ...tree.look, ...look };
  await saveTree(tree);
  return tree;
}

// ---------------- Pedidos (Yape/Plin, aprobación manual) ----------------
export async function createOrder(o: { treeId: string; kind: "gift" | "pro"; giftId?: string; from: string; opCode: string }) {
  const amount = o.kind === "pro" ? PRO_PRICE : GIFTS.find((g) => g.id === o.giftId)?.price;
  if (amount == null) throw new Error("Regalo no válido");
  const order: Order = { ...o, id: newId(10), amount, status: "pending", createdAt: Date.now() };
  await db.set(K.order(order.id), order);
  await db.rpush(K.orders, order.id);
  return order;
}

export async function listOrders() {
  const ids = await db.lrange(K.orders);
  const all = await Promise.all(ids.map((id) => db.get<Order>(K.order(id))));
  return all.filter(Boolean).reverse() as Order[];
}

export async function setOrderStatus(id: string, status: "approved" | "rejected") {
  const order = await db.get<Order>(K.order(id));
  if (!order || order.status !== "pending") return null;
  order.status = status;
  await db.set(K.order(id), order);
  if (status === "approved") {
    const tree = await getTree(order.treeId);
    if (tree) {
      if (order.kind === "pro") tree.pro = true;
      else {
        tree.openedEarly = true;
        tree.gifts.push({ giftId: order.giftId!, from: order.from, at: Date.now() });
      }
      await saveTree(tree);
    }
  }
  return order;
}

// ---------------- Vídeos para Pro gratis ----------------
export async function submitVideo(treeId: string, url: string) {
  const v: VideoSubmission = { id: newId(10), treeId, url, status: "pending", createdAt: Date.now() };
  await db.set(K.video(v.id), v);
  await db.rpush(K.videos, v.id);
  await db.set(K.treeVideo(treeId), v.id);
  return v;
}

export async function listVideos() {
  const ids = await db.lrange(K.videos);
  const all = await Promise.all(ids.map((id) => db.get<VideoSubmission>(K.video(id))));
  return all.filter(Boolean).reverse() as VideoSubmission[];
}

export async function setVideoStatus(id: string, status: "approved" | "rejected") {
  const v = await db.get<VideoSubmission>(K.video(id));
  if (!v || v.status !== "pending") return null;
  v.status = status;
  await db.set(K.video(id), v);
  if (status === "approved") {
    const tree = await getTree(v.treeId);
    if (tree) {
      const base = Math.max(Date.now(), tree.proUntil || 0);
      tree.proUntil = base + PRO_VIDEO_DAYS * 86400000;
      await saveTree(tree);
    }
  }
  return v;
}

export const rateLimit = (key: string, max: number, ttl: number) => db.incr(`rl:${key}`, ttl).then((n) => n <= max);
