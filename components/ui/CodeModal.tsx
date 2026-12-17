"use client";
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/config";
import { useI18n } from "@/lib/i18n";
import { Sheet } from "./Sheet";

export function CodeModal({ code, name, onDone }: { code: string; name: string; onDone: () => void }) {
  const { t } = useI18n();
  const [left, setLeft] = useState(5);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <Sheet open center title={t("saveCode")}>
      <p className="center muted" style={{ fontSize: 18 }}>{t("saveCodeDesc")}</p>
      <p className="center" style={{ color: "var(--gold)", fontWeight: 800, margin: "18px 0 0" }}>{BRAND.name} · {t("treeOf", { name })}</p>
      <div className="code-box">{code}</div>
      <p className="center muted" style={{ fontSize: 17 }}>{t("screenshot")}</p>
      <button className="btn" onClick={copy}>⧉ {copied ? t("copied") : t("copyCode")}</button>
      <button className="text-link" style={{ display: "block", margin: "20px auto 8px", opacity: left > 0 ? 0.5 : 1, textDecoration: left > 0 ? "none" : undefined }} disabled={left > 0} onClick={onDone}>
        {t("savedCode")}{left > 0 ? ` (${left} s)` : ""}
      </button>
      <p className="small">{t("codeLater")}</p>
    </Sheet>
  );
}
