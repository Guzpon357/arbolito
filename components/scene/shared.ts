import * as THREE from "three";

export const TREE = { bottom: 0.55, top: 4.95, radius: 1.85, tiers: 7 };

/** Radio "envolvente" del árbol a una altura y (para colocar adornos). */
export function coneRadius(y: number) {
  const t = THREE.MathUtils.clamp((y - TREE.bottom) / (TREE.top - TREE.bottom), 0, 1);
  return TREE.radius * Math.pow(1 - t, 0.95);
}

/** Pisos (faldas) del árbol: cada uno es un cono abierto con borde inferior caído. */
export type Tier = { apexY: number; edgeY: number; R: number };
export const TIERS: Tier[] = (() => {
  const out: Tier[] = [];
  const step = (TREE.top - TREE.bottom - 0.2) / TREE.tiers;
  for (let i = 0; i < TREE.tiers; i++) {
    const t = i / TREE.tiers;
    const edgeY = TREE.bottom + i * step;
    const R = TREE.radius * Math.pow(1 - t, 0.92) + 0.18;
    const apexY = Math.min(TREE.top, edgeY + step * 1.9 + 0.15);
    out.push({ apexY, edgeY, R });
  }
  return out;
})();

/** Punto sobre la falda de un piso: f=0 centro arriba, f=1 borde de abajo. */
export function tierPoint(tier: Tier, f: number) {
  const droop = -0.22 * Math.pow(f, 3);
  return { r: tier.R * f, y: tier.apexY - f * (tier.apexY - tier.edgeY) + droop };
}

/** Posición determinista de un adorno según su orden: cuelga cerca de la punta de las ramas. */
export function ornamentSlot(i: number) {
  const weights = TIERS.map((t, k) => t.R * (k === TIERS.length - 1 ? 0.3 : 1));
  const total = weights.reduce((a, b) => a + b, 0);
  const u = (i * 0.618034 + 0.27) % 1;
  let acc = 0, k = 0;
  for (; k < weights.length - 1; k++) {
    acc += weights[k] / total;
    if (u < acc) break;
  }
  const f = 0.78 + 0.17 * ((i * 0.381966 + 0.5) % 1);
  const p = tierPoint(TIERS[k], f);
  const angle = i * 2.399963 + 0.6;
  const r = p.r + 0.06;
  return { x: Math.cos(angle) * r, y: p.y - 0.06, z: Math.sin(angle) * r, angle };
}

let _dot: THREE.Texture | null = null;
/** Textura circular suave para partículas. */
export function dotTexture() {
  if (_dot) return _dot;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.55, "rgba(255,255,255,1)");
  grd.addColorStop(0.75, "rgba(255,255,255,0.6)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  _dot = new THREE.CanvasTexture(c);
  return _dot;
}

/** Textura de rayas (bastón de caramelo). */
export function stripeTexture(a = "#ffffff", b = "#d4202f") {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.fillStyle = a;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = b;
  for (let i = -64; i < 128; i += 22) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 11, 0);
    g.lineTo(i + 11 + 64, 64);
    g.lineTo(i + 64, 64);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 4);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function starShape(outer = 1, inner = 0.45, points = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  return s;
}

export function heartShape(k = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9 * k);
  s.bezierCurveTo(0.2 * k, -0.6 * k, 1 * k, -0.2 * k, 1 * k, 0.3 * k);
  s.bezierCurveTo(1 * k, 0.8 * k, 0.35 * k, 1 * k, 0, 0.55 * k);
  s.bezierCurveTo(-0.35 * k, 1 * k, -1 * k, 0.8 * k, -1 * k, 0.3 * k);
  s.bezierCurveTo(-1 * k, -0.2 * k, -0.2 * k, -0.6 * k, 0, -0.9 * k);
  return s;
}

// Material de partículas que titilan (luces, guirnalda, estrellas del cielo).
export function twinkleMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPixel: { value: Math.min(window.devicePixelRatio || 1, 2) } },
    vertexShader: /* glsl */ `
      attribute float aPhase; attribute float aSize; attribute vec3 aColor;
      uniform float uTime; uniform float uPixel;
      varying vec3 vColor; varying float vAlpha;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.5 + 0.5 * sin(uTime * (1.2 + fract(aPhase * 7.13) * 2.5) + aPhase * 6.2831);
        vAlpha = mix(0.25, 1.0, pow(tw, 3.0));
        gl_PointSize = aSize * uPixel * (260.0 / -mv.z) * (0.6 + 0.6 * tw);
        vColor = aColor;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor; varying float vAlpha;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a = a * a;
        gl_FragColor = vec4(vColor * a * vAlpha, a * vAlpha);
      }`,
  });
}

export function makePointsGeometry(pos: number[], extra: Record<string, { data: number[]; size: number }>) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  for (const [k, v] of Object.entries(extra)) g.setAttribute(k, new THREE.Float32BufferAttribute(v.data, v.size));
  return g;
}

/** PRNG con semilla para que el árbol se vea igual en cada carga. */
export function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
