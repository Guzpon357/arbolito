"use client";
import Link from "next/link";
import { useI18n, type Key } from "@/lib/i18n";

export function Legal({ k = "agree" }: { k?: Key }) {
  const { t } = useI18n();
  const [a, rest] = t(k).split("{terms}");
  const [b, c] = rest.split("{privacy}");
  return (
    <p className="small">
      {a}<Link href="/terminos">{t("terms")}</Link>{b}<Link href="/privacidad">{t("privacy")}</Link>{c}
    </p>
  );
}
