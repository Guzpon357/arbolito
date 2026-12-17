"use client";
import { useEffect, useState } from "react";
import { GIFTS, formatPrice } from "@/lib/config";
import type { Order, VideoSubmission } from "@/lib/types";

type Data = { orders: Order[]; videos: VideoSubmission[]; names: Record<string, string> };

export default function Admin() {
  const [key, setKey] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [err, setErr] = useState("");
  const [showAll, setShowAll] = useState(false);

  const load = async (k = key) => {
    setErr("");
    const r = await fetch("/api/admin", { headers: { "x-admin-key": k } });
    const j = await r.json();
    if (!r.ok) { setErr(j.error); setData(null); return; }
    localStorage.setItem("adminKey", k);
    setData(j);
  };
  useEffect(() => {
    const k = localStorage.getItem("adminKey");
    if (k) { setKey(k); load(k); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const act = async (type: "order" | "video", id: string, status: "approved" | "rejected") => {
    await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json", "x-admin-key": key }, body: JSON.stringify({ type, id, status }) });
    load();
  };
  const show = <T extends { status: string }>(l: T[]) => (showAll ? l : l.filter((x) => x.status === "pending"));
  const btns = (type: "order" | "video", id: string, status: string) =>
    status === "pending" ? (
      <>
        <button style={{ background: "#3fae5e", color: "#fff" }} onClick={() => act(type, id, "approved")}>Aprobar</button>
        <button style={{ background: "#c9424a", color: "#fff" }} onClick={() => act(type, id, "rejected")}>Rechazar</button>
      </>
    ) : status === "approved" ? "✅" : "❌";

  return (
    <main className="app page admin" style={{ maxWidth: 900 }}>
      <h1>Panel admin</h1>
      {!data && (
        <>
          <input className="field" type="password" placeholder="ADMIN_KEY" value={key} onChange={(e) => setKey(e.target.value)} />
          <button className="btn" style={{ marginTop: 12 }} onClick={() => load()}>Entrar</button>
          {err && <p className="err">{err}</p>}
        </>
      )}
      {data && (
        <>
          <label className="switch"><span>Ver también revisados</span><input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} /></label>
          <button className="btn small ghost" onClick={() => load()}>↻ Actualizar</button>
          <h3 style={{ marginTop: 24 }}>Pagos Yape/Plin</h3>
          <table>
            <thead><tr><th>Fecha</th><th>Árbol</th><th>Qué</th><th>Monto</th><th>De</th><th>N° operación</th><th></th></tr></thead>
            <tbody>
              {show(data.orders).map((o) => (
                <tr key={o.id}>
                  <td>{new Date(o.createdAt).toLocaleString("es-PE")}</td>
                  <td><a href={`/a/${o.treeId}`} target="_blank">{data.names[o.treeId]}</a></td>
                  <td>{o.kind === "pro" ? "👑 Pro" : `${GIFTS.find((g) => g.id === o.giftId)?.emoji} ${o.giftId}`}</td>
                  <td>{formatPrice(o.amount)}</td>
                  <td>{o.from}</td>
                  <td><b>{o.opCode}</b></td>
                  <td>{btns("order", o.id, o.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h3 style={{ marginTop: 24 }}>Vídeos para Pro gratis</h3>
          <table>
            <thead><tr><th>Fecha</th><th>Árbol</th><th>Enlace</th><th></th></tr></thead>
            <tbody>
              {show(data.videos).map((v) => (
                <tr key={v.id}>
                  <td>{new Date(v.createdAt).toLocaleString("es-PE")}</td>
                  <td><a href={`/a/${v.treeId}`} target="_blank">{data.names[v.treeId]}</a></td>
                  <td><a href={v.url} target="_blank" rel="noreferrer">{v.url.slice(0, 50)}</a></td>
                  <td>{btns("video", v.id, v.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  );
}
