// ============================================================
//  Configuración central: marca, precios, estilos y adornos.
//  Edita este archivo para cambiar nombres, precios o desbloqueos.
// ============================================================

export type L = { es: string; en: string };

export const BRAND = {
  name: "Arbolito",
  emoji: "🎄",
  hashtag: "#arbolito",
  tagline: {
    es: "Crea tu árbol y deja que tus amigos te cuelguen mensajes",
    en: "Make your tree and let your friends hang messages on it",
  } as L,
};

export const CURRENCY = { code: "PEN", symbol: "S/" };
export const formatPrice = (n: number) => `${CURRENCY.symbol} ${n.toFixed(2)}`;

export const LIMITS = {
  nameMax: 24,
  authorMax: 24,
  textMax: 280,
  futureMax: 600,
  messagesPerTree: 300,
  messagesPerIpPerHour: 12,
};

// ---------------- Adornos (los elige quien deja el mensaje) ----------------
export type OrnamentId =
  | "esfera_roja" | "esfera_dorada" | "esfera_azul" | "baston" | "galleta"
  | "cascanueces" | "estrella" | "campana" | "copo" | "regalo" | "pina" | "corazon";

export const ORNAMENTS: { id: OrnamentId; emoji: string; name: L }[] = [
  { id: "esfera_roja", emoji: "🔴", name: { es: "Esfera roja", en: "Red bauble" } },
  { id: "esfera_dorada", emoji: "🟡", name: { es: "Esfera dorada", en: "Gold bauble" } },
  { id: "esfera_azul", emoji: "🔵", name: { es: "Esfera azul", en: "Blue bauble" } },
  { id: "galleta", emoji: "🍪", name: { es: "Galleta", en: "Gingerbread" } },
  { id: "cascanueces", emoji: "💂", name: { es: "Cascanueces", en: "Nutcracker" } },
  { id: "baston", emoji: "🍭", name: { es: "Bastón", en: "Candy cane" } },
  { id: "estrella", emoji: "⭐", name: { es: "Estrella", en: "Star" } },
  { id: "campana", emoji: "🔔", name: { es: "Campana", en: "Bell" } },
  { id: "copo", emoji: "❄️", name: { es: "Copo", en: "Snowflake" } },
  { id: "regalo", emoji: "🎁", name: { es: "Regalito", en: "Little gift" } },
  { id: "pina", emoji: "🌰", name: { es: "Piña", en: "Pinecone" } },
  { id: "corazon", emoji: "❤️", name: { es: "Corazón", en: "Heart" } },
];

// ---------------- Estilos del árbol (se desbloquean con mensajes o Pro) ----------------
// unlock: número de mensajes necesarios. "pro" = solo con Pro.
export type Unlock = number | "pro";

export type TreeStyle = {
  id: string; name: L; unlock: Unlock;
  base: string; tip: string; snow?: boolean; rainbow?: boolean;
};
export const TREE_STYLES: TreeStyle[] = [
  { id: "clasico", name: { es: "Clásico", en: "Classic" }, unlock: 0, base: "#1f8a3e", tip: "#6fe08a" },
  { id: "bosque", name: { es: "Bosque", en: "Forest" }, unlock: 0, base: "#14592c", tip: "#3fae5e" },
  { id: "nevado", name: { es: "Nevado", en: "Snowy" }, unlock: 0, base: "#1d7a45", tip: "#bfe9cf", snow: true },
  { id: "lavanda", name: { es: "Lavanda", en: "Lavender" }, unlock: 5, base: "#8a5cd6", tip: "#e2c8ff" },
  { id: "zafiro", name: { es: "Zafiro", en: "Sapphire" }, unlock: 5, base: "#2a62c9", tip: "#9cc7ff" },
  { id: "escarcha", name: { es: "Escarcha", en: "Frost" }, unlock: 5, base: "#c9d6e6", tip: "#ffffff" },
  { id: "rosa", name: { es: "Rosa", en: "Pink" }, unlock: 10, base: "#e077a6", tip: "#ffd3e6" },
  { id: "dorado", name: { es: "Dorado", en: "Golden" }, unlock: 10, base: "#c99a2e", tip: "#ffe7a0" },
  { id: "rubi", name: { es: "Rubí", en: "Ruby" }, unlock: 15, base: "#b8243a", tip: "#ff9aa8" },
  { id: "menta", name: { es: "Menta", en: "Mint" }, unlock: 20, base: "#2fb59c", tip: "#b6ffef" },
  { id: "medianoche", name: { es: "Medianoche", en: "Midnight" }, unlock: "pro", base: "#232a6b", tip: "#8fa0ff" },
  { id: "arcoiris", name: { es: "Arcoíris", en: "Rainbow" }, unlock: "pro", base: "#ff4d6d", tip: "#ffffff", rainbow: true },
];

export type SceneStyle = { id: "montana" | "sala" | "aurora" | "estrellas"; name: L; unlock: Unlock };
export const SCENES: SceneStyle[] = [
  { id: "montana", name: { es: "Montaña nevada", en: "Snowy mountains" }, unlock: 0 },
  { id: "sala", name: { es: "Sala acogedora", en: "Cozy living room" }, unlock: 3 },
  { id: "aurora", name: { es: "Aurora boreal", en: "Northern lights" }, unlock: 10 },
  { id: "estrellas", name: { es: "Noche estrellada", en: "Starry night" }, unlock: "pro" },
];

export type TopperStyle = { id: "lazo" | "estrella" | "copo" | "corona"; name: L; unlock: Unlock };
export const TOPPERS: TopperStyle[] = [
  { id: "lazo", name: { es: "Lazo", en: "Bow" }, unlock: 0 },
  { id: "estrella", name: { es: "Estrella", en: "Star" }, unlock: 0 },
  { id: "copo", name: { es: "Copo de nieve", en: "Snowflake" }, unlock: 8 },
  { id: "corona", name: { es: "Corona", en: "Crown" }, unlock: "pro" },
];

export type TreeLook = { tree: string; scene: SceneStyle["id"]; topper: TopperStyle["id"]; train: boolean };
export const DEFAULT_LOOK: TreeLook = { tree: "clasico", scene: "montana", topper: "lazo", train: true };

export const ALL_STYLES_COUNT = TREE_STYLES.length + SCENES.length + TOPPERS.length;

export function isUnlocked(u: Unlock, messages: number, pro: boolean) {
  if (pro) return true;
  if (u === "pro") return false;
  return messages >= u;
}

/** Siguiente hito: cuántos mensajes faltan y cuántos estilos se desbloquean ahí. */
export function nextMilestone(messages: number) {
  const all = [...TREE_STYLES, ...SCENES, ...TOPPERS];
  const thresholds = Array.from(new Set(all.map((s) => s.unlock).filter((u): u is number => typeof u === "number" && u > messages))).sort((a, b) => a - b);
  if (!thresholds.length) return null;
  const at = thresholds[0];
  const items = all.filter((s) => s.unlock === at);
  return { at, missing: at - messages, count: items.length, trees: TREE_STYLES.filter((s) => s.unlock === at) };
}

// ---------------- Regalos de apertura (de pago, aprobación manual) ----------------
// Cuando se aprueba un regalo, el dueño puede abrir sus mensajes antes de Navidad
// y el regalo aparece bajo su árbol.
export const GIFTS: { id: string; emoji: string; name: L; price: number }[] = [
  { id: "farolillos", emoji: "🏮", name: { es: "Farolillos", en: "Lanterns" }, price: 4.9 },
  { id: "chocolate", emoji: "☕", name: { es: "Chocolate caliente", en: "Hot chocolate" }, price: 4.9 },
  { id: "corazon", emoji: "💝", name: { es: "Corazón", en: "Heart" }, price: 4.9 },
  { id: "muneco", emoji: "⛄", name: { es: "Muñeco blandito", en: "Squishy snowman" }, price: 4.9 },
  { id: "gatito", emoji: "🐱", name: { es: "Gatito en calcetín", en: "Kitten in a stocking" }, price: 5.9 },
  { id: "trineo", emoji: "🛷", name: { es: "Trineo", en: "Sleigh" }, price: 6.9 },
  { id: "confeti", emoji: "🎉", name: { es: "Confeti", en: "Confetti" }, price: 6.9 },
  { id: "galletas", emoji: "🍪", name: { es: "Galletas amigas", en: "Cookie friends" }, price: 6.9 },
  { id: "bufanda", emoji: "🧣", name: { es: "Bufanda cálida", en: "Warm scarf" }, price: 7.9 },
  { id: "estrellas", emoji: "🌠", name: { es: "Lluvia de estrellas", en: "Star shower" }, price: 8.9 },
  { id: "cachorro", emoji: "🐶", name: { es: "Cachorro", en: "Puppy" }, price: 8.9 },
  { id: "luz", emoji: "✨", name: { es: "Amigos de luz", en: "Light friends" }, price: 9.9 },
];

export const PRO_PRICE = 9.9;
export const PRO_VIDEO_DAYS = 30;
export const PRO_VIDEO_LIKES = 10;
