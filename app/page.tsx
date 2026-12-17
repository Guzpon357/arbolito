"use client";
import Link from "next/link";
import { BRAND, DEFAULT_LOOK } from "@/lib/config";
import { LangBanner, useI18n } from "@/lib/i18n";
import { Header } from "@/components/ui/Header";
import SceneView from "@/components/ui/SceneView";
import type { OrnamentItem } from "@/components/scene/Ornaments";

const DEMO: OrnamentItem[] = (["esfera_roja", "galleta", "cascanueces", "estrella", "baston", "esfera_dorada", "campana", "copo", "regalo", "corazon", "esfera_azul", "pina", "esfera_roja", "galleta"] as const).map((o, i) => ({ id: `d${i}`, ornament: o }));

export default function Home() {
  const { t } = useI18n();
  return (
    <main className="app">
      <Header />
      <div className="hero-stage">
        <SceneView look={DEFAULT_LOOK} items={DEMO} />
      </div>
      <div className="page" style={{ paddingTop: 0 }}>
        <h1 style={{ marginTop: 0 }}>{t("heroTitle")}</h1>
        <p className="center muted" style={{ fontSize: 18, lineHeight: 1.5 }}>{t("heroDesc")}</p>
        <Link href="/crear" className="btn" style={{ textDecoration: "none", marginTop: 22 }}>{BRAND.emoji} {t("createTitle")}</Link>
        <p className="center" style={{ marginTop: 18 }}><Link href="/restaurar" className="text-link">{t("hasTree")}</Link></p>
      </div>
      <LangBanner />
    </main>
  );
}
