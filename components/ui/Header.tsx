"use client";
import Link from "next/link";
import { useState } from "react";
import { BRAND } from "@/lib/config";
import { useI18n } from "@/lib/i18n";

export function Header({ onSettings, overlay }: { onSettings?: () => void; overlay?: boolean }) {
  const { t, lang, setLang } = useI18n();
  const [menu, setMenu] = useState(false);
  return (
    <header className={`header ${overlay ? "overlay" : ""}`}>
      <Link href="/" className="brand"><span className="logo">{BRAND.emoji}</span>{BRAND.name}</Link>
      <div className="spacer" />
      {onSettings && <button className="round-btn" aria-label={t("styles")} onClick={onSettings}>⚙️</button>}
      <button className="round-btn" aria-label="menu" onClick={() => setMenu((m) => !m)}>☰</button>
      {menu && (
        <div className="menu" onClick={() => setMenu(false)}>
          <Link href="/crear">🎄 {t("createOwn")}</Link>
          <Link href="/restaurar">🔑 {t("hasTree")}</Link>
          <button onClick={() => setLang(lang === "es" ? "en" : "es")}>🌐 {lang === "es" ? "English" : "Español"}</button>
          <Link href="/terminos">{t("terms")}</Link>
          <Link href="/privacidad">{t("privacy")}</Link>
        </div>
      )}
    </header>
  );
}
