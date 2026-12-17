"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { L } from "./config";

export type Lang = "es" | "en";

const dict = {
  treeOf: { es: "El árbol de {name}", en: "{name}'s tree" },
  messages1: { es: "1 mensaje", en: "1 message" },
  messagesN: { es: "{n} mensajes", en: "{n} messages" },
  justHung: { es: "{name} acaba de colgar uno", en: "{name} just hung one" },
  dragHint: { es: "Arrastra para girar · toca un adorno", en: "Drag to spin · tap an ornament" },
  hangMessage: { es: "Colgar un mensaje", en: "Hang a message" },
  createOwn: { es: "Crear mi propio árbol", en: "Make my own tree" },
  sendGift: { es: "Enviar un regalo de apertura", en: "Send an opening gift" },
  createTitle: { es: "Crear mi árbol", en: "Make my tree" },
  yourName: { es: "¿Cómo te llamas?", en: "What's your name?" },
  plant: { es: "Plantar mi árbol", en: "Plant my tree" },
  planting: { es: "Plantando tu árbol…", en: "Planting your tree…" },
  agree: { es: "Al crear un árbol aceptas nuestros {terms} y nuestra {privacy}.", en: "By creating a tree you accept our {terms} and {privacy}." },
  agreePay: { es: "Al pagar aceptas nuestros {terms} y nuestra {privacy}.", en: "By paying you accept our {terms} and {privacy}." },
  terms: { es: "Términos", en: "Terms" },
  privacy: { es: "Privacidad", en: "Privacy" },
  saveCode: { es: "Guarda tu código de acceso", en: "Save your access code" },
  saveCodeDesc: { es: "Guárdalo en un lugar seguro y no lo compartas: lo necesitarás para ver y gestionar tu árbol en otro dispositivo.", en: "Keep it safe and don't share it: you'll need it to see and manage your tree on another device." },
  screenshot: { es: "Haz una captura ahora para tenerlo siempre a mano", en: "Take a screenshot now so you always have it" },
  copyCode: { es: "Copiar código", en: "Copy code" },
  copied: { es: "¡Copiado!", en: "Copied!" },
  savedCode: { es: "Ya he guardado mi código", en: "I've saved my code" },
  codeLater: { es: "Puedes volver a entrar desde «Ya tengo un árbol» con este código.", en: "You can get back in from “I already have a tree” with this code." },
  share: { es: "Compartir mi árbol", en: "Share my tree" },
  shareText: { es: "¡Cuélgame un mensaje en mi árbol de Navidad! 🎄", en: "Hang a message on my Christmas tree! 🎄" },
  linkCopied: { es: "Enlace copiado", en: "Link copied" },
  future: { es: "Escribe a tu yo del futuro", en: "Write to your future self" },
  futureTitle: { es: "Para mi yo del futuro", en: "To my future self" },
  futureDesc: { es: "Se queda guardado en tu árbol y lo podrás leer en Navidad.", en: "It stays on your tree and you can read it on Christmas." },
  futureSaved: { es: "Guardado en tu árbol ✨", en: "Saved on your tree ✨" },
  save: { es: "Guardar", en: "Save" },
  moreToUnlock: { es: "{msgs} · {styles}", en: "{msgs} · {styles}" },
  unlockTrees: { es: "Con {msgs} desbloqueas {trees}", en: "Get {msgs} to unlock {trees}" },
  unlockStyles: { es: "Con {msgs} desbloqueas {styles}", en: "Get {msgs} to unlock {styles}" },
  msgsMore1: { es: "1 mensaje más", en: "1 more message" },
  msgsMoreN: { es: "{n} mensajes más", en: "{n} more messages" },
  styles1: { es: "1 estilo nuevo", en: "1 new style" },
  stylesN: { es: "{n} estilos nuevos", en: "{n} new styles" },
  trees1: { es: "este árbol", en: "this tree" },
  treesN: { es: "estos {n} árboles", en: "these {n} trees" },
  allUnlocked: { es: "¡Tienes todo desbloqueado!", en: "Everything is unlocked!" },
  seeAll: { es: "Ver los {n} árboles, escenas y estrellas", en: "See all {n} trees, scenes and toppers" },
  unlockPro: { es: "Desbloquéalo todo con Pro", en: "Unlock everything with Pro" },
  proFree: { es: "Pro gratis durante {d} días", en: "Pro free for {d} days" },
  publishTitle: { es: "Publica tu árbol y consigue Pro", en: "Post your tree and get Pro" },
  step1: { es: "Graba un vídeo corto de tu árbol. Hazlo girar.", en: "Record a short video of your tree. Spin it." },
  step2: { es: "Publícalo en TikTok, Reels o Shorts con las dos etiquetas: {tags}.", en: "Post it on TikTok, Reels or Shorts with both tags: {tags}." },
  step3: { es: "Cuando llegue a {l} me gusta, envíanos el enlace. Lo revisamos y te añadimos {d} días de Pro.", en: "When it reaches {l} likes, send us the link. We'll review it and add {d} days of Pro." },
  copy: { es: "Copiar", en: "Copy" },
  sendVideo: { es: "Enviar el enlace de mi vídeo", en: "Send my video link" },
  videoUrl: { es: "Pega el enlace del vídeo", en: "Paste the video link" },
  videoSent: { es: "¡Recibido! Lo revisamos pronto.", en: "Got it! We'll review it soon." },
  videoPending: { es: "Tu vídeo está en revisión", en: "Your video is under review" },
  send: { es: "Enviar", en: "Send" },
  styles: { es: "Estilos", en: "Styles" },
  trees: { es: "Árboles", en: "Trees" },
  scenes: { es: "Escenas", en: "Scenes" },
  toppers: { es: "Estrellas y lazos", en: "Toppers" },
  train: { es: "Trenecito", en: "Little train" },
  lockedMsgs: { es: "{n} mensajes", en: "{n} messages" },
  pro: { es: "Pro", en: "Pro" },
  youArePro: { es: "Eres Pro ✨ todo desbloqueado", en: "You're Pro ✨ everything unlocked" },
  pickOrnament: { es: "Elige tu adorno", en: "Pick your ornament" },
  yourNameShort: { es: "Tu nombre", en: "Your name" },
  yourMessage: { es: "Tu mensaje", en: "Your message" },
  msgSealed: { es: "Se abrirá en Navidad. Solo {name} podrá leerlo.", en: "It opens on Christmas. Only {name} can read it." },
  hang: { es: "Colgar en el árbol", en: "Hang it on the tree" },
  hanging: { es: "Colgando…", en: "Hanging…" },
  hungOk: { es: "¡Tu mensaje ya está en el árbol! 🎄", en: "Your message is on the tree! 🎄" },
  sealedUntil: { es: "Sellado hasta el {date}", en: "Sealed until {date}" },
  from: { es: "De {name}", en: "From {name}" },
  sealedOwner: { es: "Este mensaje se abre en Navidad. Si alguien te envía un regalo de apertura, podrás leerlos antes.", en: "This message opens on Christmas. If someone sends you an opening gift, you can read them earlier." },
  sealedVisitor: { es: "Los mensajes son privados: solo {name} los lee en Navidad.", en: "Messages are private: only {name} reads them on Christmas." },
  remove: { es: "Quitar del árbol", en: "Remove from tree" },
  confirmRemove: { es: "¿Quitar este adorno?", en: "Remove this ornament?" },
  close: { es: "Cerrar", en: "Close" },
  buyGift: { es: "Comprar un regalo de apertura", en: "Buy an opening gift" },
  giftDesc: { es: "Aparece bajo el árbol de {name} y le deja abrir sus mensajes antes de Navidad.", en: "It appears under {name}'s tree and lets them open their messages before Christmas." },
  payWith: { es: "Paga {price} por Yape o Plin a", en: "Pay {price} via Yape or Plin to" },
  opCode: { es: "Número de operación", en: "Operation number" },
  payOff: { es: "Los pagos estarán disponibles muy pronto.", en: "Payments will be available very soon." },
  confirmPay: { es: "Ya pagué, enviar", en: "I've paid, send" },
  orderSent: { es: "¡Gracias! Confirmaremos tu pago en unos minutos.", en: "Thanks! We'll confirm your payment in a few minutes." },
  buyPro: { es: "Hazte Pro por {price}", en: "Go Pro for {price}" },
  proDesc: { es: "Todos los árboles, escenas y estrellas para siempre en este árbol.", en: "All trees, scenes and toppers forever on this tree." },
  closed: { es: "Este árbol ya no recibe mensajes", en: "This tree no longer takes messages" },
  hasTree: { es: "Ya tengo un árbol", en: "I already have a tree" },
  enterCode: { es: "Escribe tu código de acceso", en: "Enter your access code" },
  enter: { es: "Entrar", en: "Enter" },
  heroTitle: { es: "Tu árbol de Navidad, lleno de mensajes", en: "Your Christmas tree, full of messages" },
  heroDesc: { es: "Crea tu árbol en 10 segundos, comparte el enlace y deja que tus amigos te cuelguen adornos con mensajes. Se abren en Navidad.", en: "Make your tree in 10 seconds, share the link and let your friends hang ornaments with messages. They open on Christmas." },
  yourMessages: { es: "Tus mensajes", en: "Your messages" },
  noMessages: { es: "Aún no hay mensajes. ¡Comparte tu árbol!", en: "No messages yet. Share your tree!" },
  giftsUnder: { es: "Regalos bajo tu árbol", en: "Gifts under your tree" },
  openedEarly: { es: "¡Te enviaron un regalo! Ya puedes leer tus mensajes.", en: "Someone sent you a gift! You can read your messages now." },
  countdown: { es: "Faltan {d} días para abrirlos", en: "{d} days until you open them" },
  switchLang: { es: "¿Cambiar a español?", en: "Switch to English?" },
  yes: { es: "Sí", en: "Yes" },
  notFound: { es: "Este árbol no existe", en: "This tree doesn't exist" },
  error: { es: "Algo salió mal", en: "Something went wrong" },
  whoHung: { es: "Quién ha colgado mensajes", en: "Who has hung messages" },
} satisfies Record<string, L>;

export type Key = keyof typeof dict;

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key, vars?: Record<string, string | number>) => string; tl: (x: L) => string };
const I18n = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");
  useEffect(() => {
    const saved = localStorage.getItem("lang") as Lang | null;
    if (saved === "es" || saved === "en") setLangState(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    localStorage.setItem("lang", l);
    setLangState(l);
  };
  const t: Ctx["t"] = (k, vars) => {
    let s: string = dict[k][lang];
    if (vars) for (const [a, b] of Object.entries(vars)) s = s.replaceAll(`{${a}}`, String(b));
    return s;
  };
  return <I18n.Provider value={{ lang, setLang, t, tl: (x) => x[lang] }}>{children}</I18n.Provider>;
}

export function useI18n() {
  const c = useContext(I18n);
  if (!c) throw new Error("I18nProvider missing");
  return c;
}

/** Pastilla "Switch to English?" cuando el idioma del teléfono no coincide. */
export function LangBanner() {
  const { lang, setLang, t } = useI18n();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("lang")) return;
    const nav = navigator.language?.toLowerCase() || "";
    if (lang === "es" && nav.startsWith("en")) setShow(true);
  }, [lang]);
  if (!show) return null;
  const other: Lang = lang === "es" ? "en" : "es";
  return (
    <div className="lang-banner">
      <span>🌐 {other === "en" ? "Switch to English?" : t("switchLang")}</span>
      <button className="pill-btn" onClick={() => { setLang(other); setShow(false); }}>{other === "en" ? "Yes" : "Sí"}</button>
      <button className="icon-btn" aria-label="close" onClick={() => { localStorage.setItem("lang", lang); setShow(false); }}>✕</button>
    </div>
  );
}
