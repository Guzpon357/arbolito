"use client";
import { useState } from "react";
import { isUnlocked, SCENES, TOPPERS, TREE_STYLES, type TreeLook, type Unlock } from "@/lib/config";
import { useI18n } from "@/lib/i18n";
import { Sheet } from "./Sheet";

const SCENE_EMOJI: Record<string, string> = { montana: "🏔️", sala: "🛋️", aurora: "🌌", estrellas: "🌙" };
const TOPPER_EMOJI: Record<string, string> = { lazo: "🎀", estrella: "⭐", copo: "❄️", corona: "👑" };

export function TreeSwatch({ base, tip, rainbow, size = 46 }: { base: string; tip: string; rainbow?: boolean; size?: number }) {
  const bg = rainbow ? "linear-gradient(#ff4d6d, #ffd54a, #3fd67a, #3c7be0, #a77be0)" : `linear-gradient(${tip}, ${base})`;
  return <div className="swatch" style={{ background: bg, width: size, height: size * 1.25 }} />;
}

export function StylesSheet({ open, onClose, look, count, pro, onChange, onPro }: {
  open: boolean; onClose: () => void; look: TreeLook; count: number; pro: boolean; onChange: (l: Partial<TreeLook>) => void; onPro: () => void;
}) {
  const { t, tl } = useI18n();
  const [tab, setTab] = useState<"trees" | "scenes" | "toppers">("trees");
  const lockLabel = (u: Unlock) => (u === "pro" ? "👑 Pro" : `🔒 ${t("lockedMsgs", { n: u })}`);
  const tile = (key: string, selected: boolean, unlock: Unlock, onPick: () => void, icon: React.ReactNode, name: string) => {
    const ok = isUnlocked(unlock, count, pro);
    return (
      <button key={key} className={`tile dark ${selected ? "sel" : ""} ${ok ? "" : "locked"}`} onClick={() => (ok ? onPick() : unlock === "pro" && onPro())}>
        {!ok && <span className="lock">{lockLabel(unlock)}</span>}
        <div style={{ height: 64, display: "grid", placeItems: "center" }}>{icon}</div>
        {name}
      </button>
    );
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("styles")}>
      <div className="tabs">
        <button className={tab === "trees" ? "on" : ""} onClick={() => setTab("trees")}>🎄 {t("trees")}</button>
        <button className={tab === "scenes" ? "on" : ""} onClick={() => setTab("scenes")}>🏔️ {t("scenes")}</button>
        <button className={tab === "toppers" ? "on" : ""} onClick={() => setTab("toppers")}>⭐ {t("toppers")}</button>
      </div>
      <div className="grid3">
        {tab === "trees" && TREE_STYLES.map((s) => tile(s.id, look.tree === s.id, s.unlock, () => onChange({ tree: s.id }), <TreeSwatch {...s} />, tl(s.name)))}
        {tab === "scenes" && SCENES.map((s) => tile(s.id, look.scene === s.id, s.unlock, () => onChange({ scene: s.id }), <span style={{ fontSize: 44 }}>{SCENE_EMOJI[s.id]}</span>, tl(s.name)))}
        {tab === "toppers" && TOPPERS.map((s) => tile(s.id, look.topper === s.id, s.unlock, () => onChange({ topper: s.id }), <span style={{ fontSize: 44 }}>{TOPPER_EMOJI[s.id]}</span>, tl(s.name)))}
      </div>
      <label className="switch">
        🚂 {t("train")}
        <input type="checkbox" checked={look.train} onChange={(e) => onChange({ train: e.target.checked })} style={{ width: 24, height: 24 }} />
      </label>
      {pro ? <p className="ok">{t("youArePro")}</p> : <button className="btn small" onClick={onPro}>👑 {t("unlockPro")}</button>}
    </Sheet>
  );
}
