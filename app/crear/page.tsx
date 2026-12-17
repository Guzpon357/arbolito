"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LIMITS } from "@/lib/config";
import { LangBanner, useI18n } from "@/lib/i18n";
import { Legal } from "@/components/ui/Legal";

export default function Crear() {
  const { t } = useI18n();
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const plant = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/trees", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || t("error"));
      sessionStorage.setItem(`newcode:${j.id}`, j.code);
      router.push(`/a/${j.id}`);
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <main className="app" style={{ background: "#0c2621", minHeight: "100dvh" }}>
      <div className="header" style={{ background: "none", justifyContent: "center" }}>
        <b style={{ fontSize: 20 }}>{t("createTitle")}</b>
        <Link href="/" className="x" style={{ position: "absolute", right: 22, fontSize: 26, textDecoration: "none" }} aria-label="close">✕</Link>
      </div>
      <div className="page">
        <h1 style={{ fontSize: 40, marginTop: 40 }}>{t("yourName")}</h1>
        <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) plant(); }} style={{ marginTop: 80 }}>
          <input className="field" style={{ textAlign: "center", fontSize: 26 }} maxLength={LIMITS.nameMax} value={name} onChange={(e) => setName(e.target.value)} autoFocus autoComplete="given-name" />
          {err && <p className="err">{err}</p>}
          <div className="bottom-fixed">
            <Legal />
            <button className="btn" disabled={busy || !name.trim()}>{busy ? t("planting") : t("plant")}</button>
          </div>
        </form>
      </div>
      <LangBanner />
    </main>
  );
}
