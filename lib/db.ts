// Almacenamiento clave-valor mínimo.
// - Producción: Upstash Redis (KV_REST_API_* o UPSTASH_REDIS_REST_*).
// - Desarrollo: archivo .data/db.json (no persiste en Vercel).
import "server-only";
import fs from "node:fs";
import path from "node:path";
import { Redis } from "@upstash/redis";
import { BlobPreconditionFailedError, get as blobGet, put as blobPut, del as blobDel } from "@vercel/blob";

export interface KV {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  del(key: string): Promise<void>;
  rpush(key: string, value: string): Promise<number>;
  lrange(key: string): Promise<string[]>;
  incr(key: string, ttlSeconds?: number): Promise<number>;
}

function redisKV(url: string, token: string): KV {
  const r = new Redis({ url, token, automaticDeserialization: false });
  return {
    async get<T>(key: string) {
      const v = await r.get<string>(key);
      return v == null ? null : (JSON.parse(v) as T);
    },
    async set(key, value) {
      await r.set(key, JSON.stringify(value));
    },
    async del(key) {
      await r.del(key);
    },
    async rpush(key, value) {
      return r.rpush(key, value);
    },
    async lrange(key) {
      return (await r.lrange<string>(key, 0, -1)).map((x) => (typeof x === "string" ? x : JSON.stringify(x)));
    },
    async incr(key, ttl) {
      const n = await r.incr(key);
      if (ttl && n === 1) await r.expire(key, ttl);
      return n;
    },
  };
}

type FileData = { kv: Record<string, string>; lists: Record<string, string[]>; exp: Record<string, number> };

function fileKV(): KV {
  const dir = path.join(process.cwd(), ".data");
  const file = path.join(dir, "db.json");
  const load = (): FileData => {
    try {
      return JSON.parse(fs.readFileSync(file, "utf8"));
    } catch {
      return { kv: {}, lists: {}, exp: {} };
    }
  };
  const save = (d: FileData) => {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(file, JSON.stringify(d));
  };
  return {
    async get<T>(key: string) {
      const d = load();
      if (d.exp[key] && d.exp[key] < Date.now()) return null;
      const v = d.kv[key];
      return v == null ? null : (JSON.parse(v) as T);
    },
    async set(key, value) {
      const d = load();
      d.kv[key] = JSON.stringify(value);
      save(d);
    },
    async del(key) {
      const d = load();
      delete d.kv[key];
      delete d.lists[key];
      save(d);
    },
    async rpush(key, value) {
      const d = load();
      (d.lists[key] ||= []).push(value);
      save(d);
      return d.lists[key].length;
    },
    async lrange(key) {
      return load().lists[key] || [];
    },
    async incr(key, ttl) {
      const d = load();
      if (d.exp[key] && d.exp[key] < Date.now()) {
        delete d.kv[key];
        delete d.exp[key];
      }
      const n = Number(d.kv[key] || 0) + 1;
      d.kv[key] = String(n);
      if (ttl && n === 1) d.exp[key] = Date.now() + ttl * 1000;
      save(d);
      return n;
    },
  };
}


// Vercel Blob (tienda privada): cada clave es un JSON; las listas usan escritura condicional (ETag).
function blobKV(): KV {
  const path = (k: string) => `kv/${k.replace(/[^a-zA-Z0-9_-]/g, "_")}.json`;
  const cache = new Map<string, { at: number; v: { text: string; etag: string } | null }>();
  const read = async (k: string, fresh = false) => {
    const c = cache.get(k);
    if (!fresh && c && Date.now() - c.at < 2500) return c.v;
    const r = await blobGet(path(k), { access: "private", useCache: false });
    const v = r && r.statusCode === 200 ? { text: await new Response(r.stream).text(), etag: r.blob.etag } : null;
    cache.set(k, { at: Date.now(), v });
    return v;
  };
  const write = async (k: string, text: string, ifMatch?: string) => {
    const res = await blobPut(path(k), text, {
      access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json",
      ...(ifMatch ? { ifMatch } : {}),
    });
    cache.set(k, { at: Date.now(), v: { text, etag: res.etag } });
  };
  const counters = new Map<string, { n: number; exp: number }>();
  return {
    async get<T>(key: string) {
      const v = await read(key);
      return v ? (JSON.parse(v.text) as T) : null;
    },
    async set(key, value) {
      await write(key, JSON.stringify(value));
    },
    async del(key) {
      cache.delete(key);
      await blobDel(path(key)).catch(() => {});
    },
    async rpush(key, value) {
      for (let i = 0; i < 6; i++) {
        const cur = await read(key, true);
        const arr: string[] = cur ? JSON.parse(cur.text) : [];
        arr.push(value);
        try {
          await write(key, JSON.stringify(arr), cur?.etag);
          return arr.length;
        } catch (e) {
          if (!(e instanceof BlobPreconditionFailedError)) throw e;
          await new Promise((r) => setTimeout(r, 50 + Math.random() * 150));
        }
      }
      throw new Error("Inténtalo de nuevo");
    },
    async lrange(key) {
      const v = await read(key);
      return v ? (JSON.parse(v.text) as string[]) : [];
    },
    async incr(key, ttl) {
      const now = Date.now();
      const c = counters.get(key);
      const n = c && c.exp > now ? c.n + 1 : 1;
      counters.set(key, { n, exp: c && c.exp > now ? c.exp : now + (ttl || 3600) * 1000 });
      return n;
    },
  };
}

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const HAS_BLOB = !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

if (!url && !HAS_BLOB && process.env.VERCEL) {
  console.warn("[arbolito] Sin base Redis configurada: los datos NO persistirán en Vercel.");
}

export const db: KV = url && token ? redisKV(url, token) : HAS_BLOB ? blobKV() : fileKV();
