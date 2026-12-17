"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { Header } from "@/components/ui/Header";

export default function Restaurar() {
  const { t } = useI18n();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    setErr("");
    const r = await fetch("/api/restore", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
    const j = await r.json();
    if (!r.ok) { setErr(j.error || t("error")); setBusy(false); return; }
    router.push(`/a/${j.id}`);
  };
  return (
    <main className="app">
      <Header />
      <div className="page">
        <h1>🔑 {t("hasTree")}</h1>
        <label className="label">{t("enterCode")}</label>
        <input className="field" style={{ textAlign: "center", fontFamily: "ui-monospace, monospace", letterSpacing: 2, textTransform: "uppercase" }} placeholder="XXXX-XXXX-XXXX" value={code} onChange={(e) => setCode(e.target.value)} />
        {err && <p className="err">{err}</p>}
        <button className="btn" style={{ marginTop: 18 }} disabled={busy || code.replace(/[^a-z0-9]/gi, "").length < 12} onClick={go}>{t("enter")}</button>
      </div>
    </main>
  );
}
