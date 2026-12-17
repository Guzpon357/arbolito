"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ALL_STYLES_COUNT, BRAND, GIFTS, LIMITS, ORNAMENTS, PRO_VIDEO_DAYS, PRO_VIDEO_LIKES, nextMilestone, type OrnamentId, type TreeLook } from "@/lib/config";
import { useI18n, LangBanner, type Key } from "@/lib/i18n";
import type { TreeView } from "@/lib/types";
import SceneView from "./ui/SceneView";
import { Header } from "./ui/Header";
import { Sheet } from "./ui/Sheet";
import { CodeModal } from "./ui/CodeModal";
import { HangSheet } from "./ui/HangSheet";
import { PaySheet } from "./ui/PaySheet";
import { StylesSheet, TreeSwatch } from "./ui/StylesSheet";
import type { OrnamentItem } from "./scene/Ornaments";

const RAIL: OrnamentId[] = ["galleta", "cascanueces", "pina"];
const emojiOf = (id: string) => (id === "futuro" ? "💌" : ORNAMENTS.find((o) => o.id === id)?.emoji || "🎄");

export default function TreePage({ initial }: { initial: TreeView }) {
  const { t, lang } = useI18n();
  const [view, setView] = useState(initial);
  const [toast, setToast] = useState<string | null>(null);
  const [highlight, setHighlight] = useState<string>();
  const [code, setCode] = useState<string | null>(null);
  const [hang, setHang] = useState<{ open: boolean; orn?: OrnamentId }>({ open: false });
  const [pay, setPay] = useState<"gift" | "pro" | null>(null);
  const [styles, setStyles] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [authors, setAuthors] = useState(false);
  const [future, setFuture] = useState(false);
  const known = useRef(new Set(initial.messages.map((m) => m.id)));
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const showToast = useCallback((s: string, ms = 4500) => {
    setToast(s);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), ms);
  }, []);

  const refresh = useCallback(async () => {
    const r = await fetch(`/api/trees/${view.id}`, { cache: "no-store" });
    if (!r.ok) return null;
    const v: TreeView = await r.json();
    const fresh = v.messages.filter((m) => !known.current.has(m.id));
    fresh.forEach((m) => known.current.add(m.id));
    setView(v);
    return { v, fresh };
  }, [view.id]);

  // Código recién creado + aviso del último mensaje + sondeo de nuevos adornos
  useEffect(() => {
    const k = `newcode:${initial.id}`;
    const c = sessionStorage.getItem(k);
    if (c) setCode(c);
    const last = initial.messages[initial.messages.length - 1];
    if (last && !c) setTimeout(() => showToast(t("justHung", { name: last.author })), 900);
    const id = setInterval(async () => {
      const res = await refresh();
      const f = res?.fresh.at(-1);
      if (f) { showToast(t("justHung", { name: f.author })); setHighlight(f.id); }
    }, 20000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const items: OrnamentItem[] = useMemo(() => {
    const list: OrnamentItem[] = view.messages.map((m) => ({ id: m.id, ornament: m.ornament }));
    if (view.future) list.unshift({ id: "futuro", ornament: "futuro" });
    return list;
  }, [view.messages, view.future]);

  const revealDate = new Date(view.revealAt).toLocaleDateString(lang === "es" ? "es-PE" : "en-US", { day: "numeric", month: "long", timeZone: "America/Lima" });
  const daysLeft = Math.max(0, Math.ceil((view.revealAt - Date.now()) / 86400000));
  const pickedMsg = picked === "futuro" ? null : view.messages.find((m) => m.id === picked);

  const updateLook = async (look: Partial<TreeLook>) => {
    setView((v) => ({ ...v, look: { ...v.look, ...look } }));
    const r = await fetch(`/api/trees/${view.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ look }) });
    if (r.ok) setView(await r.json());
  };

  const share = async () => {
    const url = `${process.env.NEXT_PUBLIC_SITE_URL || location.origin}/a/${view.id}`;
    try {
      if (navigator.share) return await navigator.share({ title: t("treeOf", { name: view.name }), text: t("shareText"), url });
    } catch { return; }
    try { await navigator.clipboard.writeText(url); } catch {}
    showToast(t("linkCopied"), 2500);
  };

  const removeMsg = async (id: string) => {
    if (!confirm(t("confirmRemove"))) return;
    await fetch(`/api/trees/${view.id}/messages/${id}`, { method: "DELETE" });
    setPicked(null);
    refresh();
  };

  const ms = nextMilestone(view.count);
  const pl = (n: number, one: Key, many: Key) => (n === 1 ? t(one) : t(many, { n }));
  const msgs = ms ? pl(ms.missing, "msgsMore1", "msgsMoreN") : "";

  return (
    <main className="app">
      <Header onSettings={view.isOwner ? () => setStyles(true) : undefined} />

      <div className="tree-top">
        <h1 className="title">{t("treeOf", { name: view.name })}</h1>
        <button className="count-link" onClick={() => setAuthors(true)}>
          {view.count === 1 ? t("messages1") : t("messagesN", { n: view.count })}
        </button>
      </div>

      <section className="stage">
        <div className="stage-full">
          <SceneView look={view.look} items={items} onPick={setPicked} highlight={highlight} />
        </div>
        {toast && <div className="toast">💬 <span>{toast}</span></div>}
        {!view.isOwner && !view.closed && (
          <div className="rail">
            <div className="hook" />
            {RAIL.map((o, i) => (
              <button key={o} aria-label={o} onClick={() => setHang({ open: true, orn: o })}>
                {ORNAMENTS.find((x) => x.id === o)?.emoji}
                {i === 0 && <span className="plus">+</span>}
              </button>
            ))}
          </div>
        )}
        {view.gifts.length > 0 && (
          <div style={{ position: "absolute", right: 14, top: 10, zIndex: 4, fontSize: 30, display: "flex", gap: 2 }}>
            {view.gifts.slice(-5).map((g, i) => <span key={i}>{GIFTS.find((x) => x.id === g.giftId)?.emoji}</span>)}
          </div>
        )}
        <div className="hint">{t("dragHint")}</div>
      </section>

      {/* -------- Visitante -------- */}
      {!view.isOwner && (
        <div className="cta-wrap">
          {view.closed ? (
            <p className="notice">{t("closed")}</p>
          ) : (
            <button className="btn" onClick={() => setHang({ open: true })}>✍️ {t("hangMessage")}</button>
          )}
          <div className="links">
            <Link href="/crear">{t("createOwn")}</Link>
            <span className="dot">·</span>
            <button className="gift" onClick={() => setPay("gift")}>🎁 {t("sendGift")}</button>
          </div>
        </div>
      )}

      {/* -------- Dueño -------- */}
      {view.isOwner && (
        <>
          <div className="cta-wrap">
            <button className="btn" onClick={share}>⇪ {t("share")}</button>
            <button className="text-link" onClick={() => setFuture(true)}>{t("future")}</button>
            {ms && (
              <button className="pill" onClick={() => setStyles(true)}>
                <span className="ring" style={{ ["--p" as string]: Math.round((view.count / ms.at) * 100) }} />
                {t("moreToUnlock", { msgs, styles: pl(ms.count, "styles1", "stylesN") })} ›
              </button>
            )}
          </div>

          <div className="section">
            {view.revealed ? (
              !view.closed && <p className="notice">🎁 {t("openedEarly")}</p>
            ) : (
              <p className="notice">🔒 {t("countdown", { d: daysLeft })} · {revealDate}</p>
            )}

            <div className="card center">
              {ms ? (
                <>
                  <div className="style-row">
                    {(ms.trees.length ? ms.trees : []).slice(0, 3).map((s) => (
                      <div key={s.id} className="style-thumb"><TreeSwatch {...s} size={44} /></div>
                    ))}
                  </div>
                  <h2>{ms.trees.length ? t("unlockTrees", { msgs, trees: pl(ms.trees.length, "trees1", "treesN") }) : t("unlockStyles", { msgs, styles: pl(ms.count, "styles1", "stylesN") })}</h2>
                  <div className="progress">
                    <div className="bar"><i style={{ width: `${Math.min(100, (view.count / ms.at) * 100)}%` }} /></div>
                    <b>{view.count} <span className="muted">/ {ms.at}</span></b>
                  </div>
                </>
              ) : (
                <h2>{t("allUnlocked")}</h2>
              )}
              <button className="btn" onClick={() => setStyles(true)}>{t("seeAll", { n: ALL_STYLES_COUNT })}</button>
              {!view.pro && (
                <button className="text-link" style={{ marginTop: 18 }} onClick={() => setPay("pro")}>{t("unlockPro")}</button>
              )}
            </div>

            {!view.pro && <VideoCard view={view} onSent={() => setView((v) => ({ ...v, pendingVideo: true }))} />}

            <div className="card">
              <h3>{t("yourMessages")}</h3>
              {view.messages.length === 0 && <p className="muted">{t("noMessages")}</p>}
              <div className="msg-list">
                {[...view.messages].reverse().map((m) => (
                  <button key={m.id} className="msg" onClick={() => setPicked(m.id)}>
                    <span className="e">{emojiOf(m.ornament)}</span>
                    <span>
                      <div className="who">{m.author}</div>
                      <div className="txt">{m.text ?? `🔒 ${t("sealedUntil", { date: revealDate })}`}</div>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {view.gifts.length > 0 && (
              <div className="card">
                <h3>{t("giftsUnder")}</h3>
                <div className="msg-list">
                  {view.gifts.map((g, i) => {
                    const gift = GIFTS.find((x) => x.id === g.giftId);
                    return (
                      <div key={i} className="msg"><span className="e">{gift?.emoji}</span><span><div className="who">{gift?.name[lang]}</div><div className="txt">{t("from", { name: g.from })}</div></span></div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* -------- Hojas / modales -------- */}
      {code && (
        <CodeModal code={code} name={view.name} onDone={() => { sessionStorage.removeItem(`newcode:${view.id}`); setCode(null); }} />
      )}

      <HangSheet
        open={hang.open}
        initial={hang.orn}
        treeId={view.id}
        owner={view.name}
        onClose={() => setHang({ open: false })}
        onDone={async (id) => {
          setHang({ open: false });
          known.current.add(id);
          await refresh();
          setHighlight(id);
          showToast(t("hungOk"));
        }}
      />

      {pay && <PaySheet open mode={pay} treeId={view.id} owner={view.name} onClose={() => setPay(null)} />}

      {view.isOwner && (
        <StylesSheet open={styles} onClose={() => setStyles(false)} look={view.look} count={view.count} pro={view.pro} onChange={updateLook} onPro={() => { setStyles(false); setPay("pro"); }} />
      )}

      <Sheet open={!!picked} onClose={() => setPicked(null)} center>
        {picked === "futuro" ? (
          <>
            <p className="center" style={{ fontSize: 56, margin: "6px 0" }}>💌</p>
            <h2>{t("futureTitle")}</h2>
            <p className="center" style={{ fontSize: 18, whiteSpace: "pre-wrap" }}>{view.future?.text ?? `🔒 ${t("sealedUntil", { date: revealDate })}`}</p>
          </>
        ) : pickedMsg ? (
          <>
            <p className="center" style={{ fontSize: 56, margin: "6px 0" }}>{emojiOf(pickedMsg.ornament)}</p>
            <h2>{t("from", { name: pickedMsg.author })}</h2>
            {pickedMsg.text ? (
              <p className="center" style={{ fontSize: 19, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{pickedMsg.text}</p>
            ) : (
              <>
                <p className="center" style={{ color: "var(--gold)", fontWeight: 800 }}>🔒 {t("sealedUntil", { date: revealDate })}</p>
                <p className="center muted">{view.isOwner ? t("sealedOwner") : t("sealedVisitor", { name: view.name })}</p>
              </>
            )}
            {view.isOwner && (
              <button className="text-link" style={{ display: "block", margin: "14px auto 0", fontSize: 16, color: "#ff9b9b" }} onClick={() => removeMsg(pickedMsg.id)}>{t("remove")}</button>
            )}
            {!view.isOwner && !view.closed && (
              <button className="btn small" style={{ marginTop: 16 }} onClick={() => { setPicked(null); setHang({ open: true }); }}>✍️ {t("hangMessage")}</button>
            )}
          </>
        ) : null}
      </Sheet>

      <Sheet open={authors} onClose={() => setAuthors(false)} title={t("whoHung")}>
        {view.messages.length === 0 && <p className="center muted">{t("noMessages")}</p>}
        <div className="msg-list">
          {[...view.messages].reverse().map((m) => (
            <button key={m.id} className="msg" onClick={() => { setAuthors(false); setPicked(m.id); setHighlight(m.id); }}>
              <span className="e">{emojiOf(m.ornament)}</span>
              <span><div className="who">{m.author}</div><div className="txt">{new Date(m.createdAt).toLocaleDateString(lang === "es" ? "es-PE" : "en-US")}</div></span>
            </button>
          ))}
        </div>
      </Sheet>

      {view.isOwner && <FutureSheet open={future} onClose={() => setFuture(false)} view={view} onSaved={(v) => { setView(v); setFuture(false); showToast(t("futureSaved"), 3000); }} />}

      <LangBanner />
    </main>
  );
}

function FutureSheet({ open, onClose, view, onSaved }: { open: boolean; onClose: () => void; view: TreeView; onSaved: (v: TreeView) => void }) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    const r = await fetch(`/api/trees/${view.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ future: text }) });
    setBusy(false);
    if (r.ok) onSaved(await r.json());
  };
  return (
    <Sheet open={open} onClose={onClose} title={`💌 ${t("futureTitle")}`}>
      <p className="center muted">{t("futureDesc")}</p>
      <textarea className="field" maxLength={LIMITS.futureMax} value={text} onChange={(e) => setText(e.target.value)} placeholder="Querido yo…" />
      <button className="btn" style={{ marginTop: 14 }} disabled={busy || !text.trim()} onClick={save}>{t("save")}</button>
    </Sheet>
  );
}

function VideoCard({ view, onSent }: { view: TreeView; onSent: () => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const tags = `${BRAND.hashtag} #${view.tag}`;
  const send = async () => {
    setErr("");
    const r = await fetch("/api/videos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ treeId: view.id, url }) });
    const j = await r.json();
    if (!r.ok) return setErr(j.error || t("error"));
    setOpen(false);
    onSent();
  };
  return (
    <div className="card">
      <span className="badge">👑 {t("proFree", { d: PRO_VIDEO_DAYS })}</span>
      <h2>{t("publishTitle")}</h2>
      <ol className="steps">
        <li><span className="n">1</span>{t("step1")}</li>
        <li><span className="n">2</span>{t("step2", { tags })}</li>
        <li><span className="n">3</span>{t("step3", { l: PRO_VIDEO_LIKES, d: PRO_VIDEO_DAYS })}</li>
      </ol>
      <button className="tags" onClick={async () => { try { await navigator.clipboard.writeText(tags); } catch {} setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
        {tags} <span className="copy">⧉ {copied ? t("copied") : t("copy")}</span>
      </button>
      {view.pendingVideo ? (
        <p className="ok">⏳ {t("videoPending")}</p>
      ) : (
        <button className="btn" onClick={() => setOpen(true)}>▷ {t("sendVideo")}</button>
      )}
      <Sheet open={open} onClose={() => setOpen(false)} title={t("sendVideo")}>
        <input className="field" placeholder="https://www.tiktok.com/@..." value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" />
        {err && <p className="err">{err}</p>}
        <button className="btn" style={{ marginTop: 14 }} disabled={!url.trim()} onClick={send}>{t("send")}</button>
      </Sheet>
    </div>
  );
}
