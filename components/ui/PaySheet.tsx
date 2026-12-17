"use client";
import { useEffect, useState } from "react";
import { GIFTS, LIMITS, PRO_PRICE, formatPrice } from "@/lib/config";
import { useI18n } from "@/lib/i18n";
import { Legal } from "./Legal";
import { Sheet } from "./Sheet";

const YAPE_NUMBER = process.env.NEXT_PUBLIC_YAPE_NUMBER || "900 939 057";
const YAPE_NAME = process.env.NEXT_PUBLIC_YAPE_NAME || "Leonardo";
const YAPE_QR = process.env.NEXT_PUBLIC_YAPE_QR || "";

/** Regalo de apertura (mode="gift") o Pro (mode="pro"). Pago por Yape/Plin con aprobación manual. */
export function PaySheet({ open, onClose, mode, treeId, owner }: { open: boolean; onClose: () => void; mode: "gift" | "pro"; treeId: string; owner: string }) {
  const { t, tl } = useI18n();
  const [gift, setGift] = useState<string | null>(null);
  const [step, setStep] = useState<"pick" | "pay" | "done">(mode === "pro" ? "pay" : "pick");
  const [from, setFrom] = useState("");
  const [op, setOp] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (open) { setStep(mode === "pro" ? "pay" : "pick"); setErr(""); setOp(""); }
    setFrom(localStorage.getItem("author") || "");
  }, [open, mode]);

  const price = mode === "pro" ? PRO_PRICE : GIFTS.find((g) => g.id === gift)?.price || 0;

  const send = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ treeId, kind: mode, giftId: gift, from, opCode: op }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || t("error"));
      setStep("done");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} center title={mode === "pro" ? t("unlockPro") : t("buyGift")}>
      {step === "pick" && (
        <>
          <p className="center muted">{t("giftDesc", { name: owner })}</p>
          <div className="grid3">
            {GIFTS.map((g) => (
              <button key={g.id} className={`tile ${gift === g.id ? "sel" : ""}`} onClick={() => setGift(g.id)}>
                <span className="em">{g.emoji}</span>
                {tl(g.name)}
                <span className="price">{formatPrice(g.price)}</span>
              </button>
            ))}
          </div>
          <button className="btn" style={{ marginTop: 18 }} disabled={!gift} onClick={() => setStep("pay")}>{t("buyGift")}</button>
          <Legal k="agreePay" />
        </>
      )}
      {step === "pay" && (
        <>
          {mode === "pro" ? (
            <p className="center muted">{t("proDesc")}</p>
          ) : (
            <p className="center" style={{ fontSize: 50, margin: 0 }}>{GIFTS.find((g) => g.id === gift)?.emoji}</p>
          )}
          {!YAPE_NUMBER ? (
            <p className="notice" style={{ margin: "14px 0" }}>⏳ {t("payOff")}</p>
          ) : (<>
          <div className="pay-box">
            <div className="muted">{t("payWith", { price: formatPrice(price) })}</div>
            <div className="num">{YAPE_NUMBER}</div>
            <div style={{ fontWeight: 800 }}>{YAPE_NAME}</div>
            {YAPE_QR && <img src={YAPE_QR} alt="QR" style={{ width: 180, marginTop: 10, borderRadius: 12 }} />}
          </div>
          <label className="label" htmlFor="from">{t("yourNameShort")}</label>
          <input id="from" className="field" maxLength={LIMITS.authorMax} value={from} onChange={(e) => setFrom(e.target.value)} />
          <label className="label" htmlFor="op">{t("opCode")}</label>
          <input id="op" className="field" inputMode="numeric" value={op} onChange={(e) => setOp(e.target.value)} />
          {err && <p className="err">{err}</p>}
          <button className="btn" style={{ marginTop: 18 }} disabled={busy || !from.trim() || op.trim().length < 4} onClick={send}>{t("confirmPay")}</button>
          </>)}
          <Legal k="agreePay" />
        </>
      )}
      {step === "done" && (
        <>
          <p className="center" style={{ fontSize: 56, margin: 0 }}>🎁</p>
          <p className="ok" style={{ fontSize: 19 }}>{t("orderSent")}</p>
          <button className="btn" style={{ marginTop: 18 }} onClick={onClose}>{t("close")}</button>
        </>
      )}
    </Sheet>
  );
}
