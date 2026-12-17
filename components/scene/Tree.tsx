"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TreeStyle, TopperStyle } from "@/lib/config";
import { TIERS, TREE, coneRadius, dotTexture, makePointsGeometry, seeded, starShape, tierPoint, twinkleMaterial } from "./shared";

export function Foliage({ style }: { style: TreeStyle }) {
  const geo = useMemo(() => {
    const rnd = seeded(7);
    const base = new THREE.Color(style.base);
    const tip = new THREE.Color(style.tip);
    const dark = base.clone().multiplyScalar(0.45);
    const L = new THREE.Vector3(0.45, 0.7, 0.55).normalize();
    const pos: number[] = [];
    const col: number[] = [];
    const c = new THREE.Color();
    const n = new THREE.Vector3();
    const H = TREE.top - TREE.bottom;
    // Racimos: un centro y varias "agujas" alrededor -> aspecto frondoso
    TIERS.forEach((tier, ti) => {
      const clumps = Math.round(260 + tier.R * 420);
      for (let k = 0; k < clumps; k++) {
        const f = Math.sqrt(rnd()) * 1.02; // más racimos hacia el borde
        const a = rnd() * Math.PI * 2;
        const depth = Math.pow(rnd(), 2) * 0.35; // hacia adentro de la falda
        const p = tierPoint(tier, Math.min(1.04, f));
        const r = Math.max(0, p.r - depth * tier.R * 0.5);
        const cx = Math.cos(a) * r, cz = Math.sin(a) * r, cy = p.y - depth * 0.35;
        // color del racimo
        const edge = THREE.MathUtils.clamp(f, 0, 1);
        c.copy(dark).lerp(base, 0.35 + 0.65 * edge * (1 - depth * 1.5));
        if (rnd() < 0.35 * edge) c.lerp(tip, 0.25 + rnd() * 0.45);
        if (style.rainbow) c.setHSL((cy / H * 0.8 + a / 6.283) % 1, 0.75, 0.32 + 0.25 * edge);
        if (style.snow && rnd() < 0.5 * edge && depth < 0.1) c.set("#eef7ff");
        n.set(Math.cos(a) * 0.8, 0.6, Math.sin(a) * 0.8).normalize();
        const light = 0.62 + 0.5 * Math.max(0, n.dot(L));
        const per = 7 + Math.floor(rnd() * 5);
        for (let j = 0; j < per; j++) {
          const s = 0.06 + 0.05 * f;
          pos.push(cx + (rnd() - 0.5) * s * 2, cy + (rnd() - 0.5) * s * 1.2, cz + (rnd() - 0.5) * s * 2);
          const v = (0.8 + rnd() * 0.35) * light * (ti === TIERS.length - 1 ? 1.05 : 1);
          col.push(c.r * v, c.g * v, c.b * v);
        }
      }
    });
    return makePointsGeometry(pos, { color: { data: col, size: 3 } });
  }, [style]);

  const inner = useMemo(() => new THREE.Color(style.base).multiplyScalar(0.22), [style]);

  return (
    <group>
      <points geometry={geo}>
        <pointsMaterial vertexColors size={0.075} sizeAttenuation map={dotTexture()} alphaTest={0.45} transparent={false} />
      </points>
      {TIERS.map((t, i) => (
        <mesh key={i} position={[0, (t.apexY + t.edgeY) / 2 - 0.08, 0]}>
          <coneGeometry args={[t.R * 0.82, t.apexY - t.edgeY, 20, 1, true]} />
          <meshBasicMaterial color={inner} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.22, 0.3, 0.8, 12]} />
        <meshStandardMaterial color="#5a3418" roughness={1} />
      </mesh>
    </group>
  );
}

/** Lucecitas que titilan sobre las ramas. */
export function TwinkleLights({ color = "#fffaf0", count = 520 }: { color?: string; count?: number }) {
  const mat = useMemo(() => twinkleMaterial(), []);
  const geo = useMemo(() => {
    const rnd = seeded(21);
    const pos: number[] = [], ph: number[] = [], sz: number[] = [], col: number[] = [];
    const c = new THREE.Color(color);
    for (let i = 0; i < count; i++) {
      const tier = TIERS[Math.floor(rnd() * TIERS.length)];
      const p = tierPoint(tier, 0.35 + Math.sqrt(rnd()) * 0.67);
      const a = rnd() * Math.PI * 2;
      pos.push(Math.cos(a) * (p.r + 0.04), p.y + 0.03, Math.sin(a) * (p.r + 0.04));
      ph.push(rnd());
      sz.push(0.09 + rnd() * 0.16);
      col.push(c.r, c.g, c.b);
    }
    return makePointsGeometry(pos, { aPhase: { data: ph, size: 1 }, aSize: { data: sz, size: 1 }, aColor: { data: col, size: 3 } });
  }, [color, count]);
  useFrame(({ clock }) => (mat.uniforms.uTime.value = clock.elapsedTime));
  return <points geometry={geo} material={mat} />;
}

/** Guirnalda dorada en espiral que gira alrededor del árbol. */
export function Spiral() {
  const ref = useRef<THREE.Points>(null);
  const mat = useMemo(() => twinkleMaterial(), []);
  const geo = useMemo(() => {
    const rnd = seeded(5);
    const pos: number[] = [], ph: number[] = [], sz: number[] = [], col: number[] = [];
    const gold = new THREE.Color("#ffd98a"), white = new THREE.Color("#ffffff");
    const N = 1000;
    for (let i = 0; i < N; i++) {
      const t = i / N;
      const y = 0.9 + t * 4.4;
      const a = t * Math.PI * 2 * 2.4;
      const r = coneRadius(y) * 1.12 + 0.55 + (rnd() - 0.5) * 0.18;
      pos.push(Math.cos(a) * r + (rnd() - 0.5) * 0.12, y + (rnd() - 0.5) * 0.12, Math.sin(a) * r + (rnd() - 0.5) * 0.12);
      ph.push(rnd());
      sz.push(0.1 + rnd() * 0.2);
      const c = gold.clone().lerp(white, rnd() * 0.6);
      col.push(c.r, c.g, c.b);
    }
    return makePointsGeometry(pos, { aPhase: { data: ph, size: 1 }, aSize: { data: sz, size: 1 }, aColor: { data: col, size: 3 } });
  }, []);
  useFrame(({ clock }, dt) => {
    mat.uniforms.uTime.value = clock.elapsedTime;
    if (ref.current) ref.current.rotation.y -= dt * 0.35;
  });
  return <points ref={ref} geometry={geo} material={mat} />;
}

export function Topper({ kind }: { kind: TopperStyle["id"] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = TREE.top + 0.18 + Math.sin(clock.elapsedTime * 1.5) * 0.02;
  });
  return (
    <group ref={ref} position={[0, TREE.top + 0.18, 0]}>
      {kind === "lazo" && <Bow />}
      {kind === "estrella" && <StarTop />}
      {kind === "copo" && <SnowflakeTop />}
      {kind === "corona" && <CrownTop />}
    </group>
  );
}

function Bow() {
  const velvet = <meshStandardMaterial color="#b3141f" roughness={0.55} metalness={0.05} />;
  const loop = (side: number) => (
    <mesh position={[side * 0.27, 0.1, 0]} rotation={[0, 0, side * 0.3]} scale={[1, 0.78, 0.6]}>
      <torusGeometry args={[0.24, 0.11, 14, 32]} />
      {velvet}
    </mesh>
  );
  const tail = (side: number) => (
    <mesh position={[side * 0.2, -0.36, 0.03]} rotation={[0.15, 0, side * 0.4]}>
      <boxGeometry args={[0.16, 0.7, 0.04]} />
      {velvet}
    </mesh>
  );
  return (
    <group scale={1.15}>
      {loop(-1)}
      {loop(1)}
      {tail(-1)}
      {tail(1)}
      <mesh>
        <sphereGeometry args={[0.13, 16, 16]} />
        {velvet}
      </mesh>
    </group>
  );
}

function StarTop() {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(starShape(0.48, 0.2), { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), []);
  return (
    <group position={[0, 0.15, 0]}>
      <mesh geometry={geo} position={[0, 0, -0.05]}>
        <meshStandardMaterial color="#ffd54a" emissive="#ffb300" emissiveIntensity={0.9} metalness={0.6} roughness={0.25} />
      </mesh>
      <Glow color="#ffd36a" size={2.2} />
      <pointLight color="#ffd36a" intensity={3} distance={4} />
    </group>
  );
}

function SnowflakeTop() {
  return (
    <group position={[0, 0.2, 0]}>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
          <mesh>
            <boxGeometry args={[0.9, 0.06, 0.05]} />
            <meshStandardMaterial color="#e8f6ff" emissive="#9fd8ff" emissiveIntensity={0.8} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.3, 0, 0]}>
              <mesh rotation={[0, 0, 0.8]}><boxGeometry args={[0.2, 0.04, 0.04]} /><meshStandardMaterial color="#e8f6ff" emissive="#9fd8ff" emissiveIntensity={0.8} /></mesh>
              <mesh rotation={[0, 0, -0.8]}><boxGeometry args={[0.2, 0.04, 0.04]} /><meshStandardMaterial color="#e8f6ff" emissive="#9fd8ff" emissiveIntensity={0.8} /></mesh>
            </group>
          ))}
        </group>
      ))}
      <Glow color="#9fd8ff" size={2} />
    </group>
  );
}

function CrownTop() {
  const gold = <meshStandardMaterial color="#f2c14e" metalness={0.85} roughness={0.25} emissive="#7a5200" emissiveIntensity={0.3} />;
  return (
    <group position={[0, 0.05, 0]}>
      <mesh>
        <cylinderGeometry args={[0.32, 0.28, 0.22, 24, 1, true]} />
        {gold}
      </mesh>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 0.3, 0.2, Math.sin(a) * 0.3]}>
            <mesh><coneGeometry args={[0.07, 0.2, 8]} />{gold}</mesh>
            <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.04, 10, 10]} /><meshStandardMaterial color={i % 2 ? "#e0245e" : "#2c7be5"} emissive={i % 2 ? "#e0245e" : "#2c7be5"} emissiveIntensity={0.5} /></mesh>
          </group>
        );
      })}
      <Glow color="#ffd36a" size={1.6} />
    </group>
  );
}

export function Glow({ color, size }: { color: string; size: number }) {
  return (
    <sprite scale={[size, size, 1]}>
      <spriteMaterial map={dotTexture()} color={color} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}
