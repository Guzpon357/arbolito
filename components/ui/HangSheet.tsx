"use client";
import { useEffect, useState } from "react";
import { LIMITS, ORNAMENTS, type OrnamentId } from "@/lib/config";
import { useI18n } from "@/lib/i18n";
import { Sheet } from "./Sheet";

export function HangSheet({ open, onClose, treeId, owner, initial, onDone }: {
  open: boolean; onClose: () => void; treeId: string; owner: string; initial?: OrnamentId; onDone: (id: string) => void;
}) {
  const { t, tl } = useI18n();
  const [orn, setOrn] = useState<OrnamentId>(initial || "esfera_roja");
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => { if (initial) setOrn(initial); }, [initial, open]);
  useEffect(() => { setAuthor(localStorage.getItem("author") || ""); }, []);

  const submit = async () => {
    setErr("");
    setBusy(true);
    try {
      const r = await fetch(`/api/trees/${treeId}/messages`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author, text, ornament: orn }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || t("error"));
      localStorage.setItem("author", author);
      setText("");
      onDone(j.id);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("hangMessage")}>
      <span className="label">{t("pickOrnament")}</span>
      <div className="grid3" style={{ gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
        {ORNAMENTS.map((o) => (
          <button key={o.id} className={`tile dark ${orn === o.id ? "sel" : ""}`} style={{ fontSize: 12, padding: "8px 2px" }} onClick={() => setOrn(o.id)}>
            <span style={{ fontSize: 30 }}>{o.emoji}</span>
            {tl(o.name)}
          </button>
        ))}
      </div>
      <label className="label" htmlFor="author">{t("yourNameShort")}</label>
      <input id="author" className="field" maxLength={LIMITS.authorMax} value={author} onChange={(e) => setAuthor(e.target.value)} autoComplete="given-name" />
      <label className="label" htmlFor="text">{t("yourMessage")}</label>
      <textarea id="text" className="field" maxLength={LIMITS.textMax} value={text} onChange={(e) => setText(e.target.value)} />
      <p className="small" style={{ textAlign: "right", margin: "4px 4px 0" }}>{text.length}/{LIMITS.textMax}</p>
      <p className="small">🔒 {t("msgSealed", { name: owner })}</p>
      {err && <p className="err">{err}</p>}
      <button className="btn" style={{ marginTop: 14 }} disabled={busy || !author.trim() || !text.trim()} onClick={submit}>
        {busy ? t("hanging") : `${ORNAMENTS.find((o) => o.id === orn)?.emoji} ${t("hang")}`}
      </button>
    </Sheet>
  );
}
