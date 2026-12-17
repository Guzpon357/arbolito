"use client";
import { useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { OrnamentId } from "@/lib/config";
import { heartShape, ornamentSlot, starShape, stripeTexture } from "./shared";
import { Glow } from "./Tree";

export type OrnamentItem = { id: string; ornament: OrnamentId | "futuro" };

export function Ornaments({ items, onPick, highlight }: { items: OrnamentItem[]; onPick?: (id: string) => void; highlight?: string }) {
  return (
    <group>
      {items.map((it, i) => (
        <PlacedOrnament key={it.id} index={i} item={it} onPick={onPick} highlight={highlight === it.id} />
      ))}
    </group>
  );
}

function PlacedOrnament({ index, item, onPick, highlight }: { index: number; item: OrnamentItem; onPick?: (id: string) => void; highlight: boolean }) {
  const slot = useMemo(() => ornamentSlot(index), [index]);
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const born = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const g = ref.current;
    if (!g) return;
    if (born.current == null) born.current = clock.elapsedTime;
    const age = clock.elapsedTime - born.current;
    const pop = Math.min(1, age * 2.5);
    const s = 1.65 * (hover || highlight ? 1.25 : 1) * (pop < 1 ? 1 - Math.pow(1 - pop, 3) : 1);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, s, 0.25));
    g.rotation.z = Math.sin(clock.elapsedTime * 1.3 + index) * 0.08;
  });
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 8) return; // fue un arrastre, no un toque
    e.stopPropagation();
    onPick?.(item.id);
  };
  return (
    <group position={[slot.x, slot.y, slot.z]} rotation={[0, -slot.angle + Math.PI / 2, 0]}>
      <group ref={ref} scale={0.001}>
        {/* hilo */}
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.12, 4]} />
          <meshBasicMaterial color="#e8c56b" />
        </mesh>
        <group position={[0, -0.05, 0]}>
          <OrnamentModel kind={item.ornament} />
        </group>
        {/* zona táctil invisible, más grande que el adorno */}
        <mesh
          position={[0, -0.05, 0]}
          onClick={click}
          onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }}
        >
          <sphereGeometry args={[0.26, 8, 8]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {highlight && <Glow color="#fff1b0" size={0.9} />}
      </group>
    </group>
  );
}

const cap = (
  <mesh position={[0, 0.13, 0]}>
    <cylinderGeometry args={[0.035, 0.04, 0.05, 10]} />
    <meshStandardMaterial color="#d9b65d" metalness={0.9} roughness={0.25} />
  </mesh>
);

export function OrnamentModel({ kind }: { kind: OrnamentItem["ornament"] }) {
  switch (kind) {
    case "esfera_roja":
    case "esfera_dorada":
    case "esfera_azul": {
      const color = kind === "esfera_roja" ? "#d11f2e" : kind === "esfera_dorada" ? "#e9b949" : "#2f6fe0";
      return (
        <group>
          <mesh>
            <sphereGeometry args={[0.13, 24, 24]} />
            <meshPhysicalMaterial color={color} metalness={0.55} roughness={0.18} clearcoat={1} clearcoatRoughness={0.1} />
          </mesh>
          {cap}
        </group>
      );
    }
    case "galleta":
      return <Gingerbread />;
    case "cascanueces":
      return <Nutcracker />;
    case "baston":
      return <CandyCane />;
    case "estrella":
      return <StarOrnament color="#ffd54a" />;
    case "campana":
      return <Bell />;
    case "copo":
      return <Snowflake />;
    case "regalo":
      return <GiftBox />;
    case "pina":
      return (
        <mesh rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.09, 0.26, 7, 4]} />
          <meshStandardMaterial color="#7a4a22" roughness={0.9} flatShading />
        </mesh>
      );
    case "corazon":
      return <Heart />;
    case "futuro":
      return (
        <group>
          <StarOrnament color="#bfe6ff" />
          <Glow color="#bfe6ff" size={0.7} />
        </group>
      );
  }
}

function Gingerbread() {
  const m = <meshStandardMaterial color="#b8692e" roughness={0.85} />;
  const icing = <meshStandardMaterial color="#ffffff" roughness={0.5} />;
  return (
    <group scale={[1, 1, 0.45]} position={[0, -0.02, 0]}>
      <mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.065, 16, 16]} />{m}</mesh>
      <mesh position={[0, -0.02, 0]} scale={[1, 1.2, 1]}><sphereGeometry args={[0.075, 16, 16]} />{m}</mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.09, 0.01, 0]} rotation={[0, 0, s * 1.1]}><capsuleGeometry args={[0.028, 0.06, 4, 8]} />{m}</mesh>
          <mesh position={[s * 0.045, -0.12, 0]} rotation={[0, 0, s * 0.3]}><capsuleGeometry args={[0.03, 0.06, 4, 8]} />{m}</mesh>
          <mesh position={[s * 0.022, 0.115, 0.06]}><sphereGeometry args={[0.009, 6, 6]} /><meshBasicMaterial color="#2a1408" /></mesh>
        </group>
      ))}
      {[0.02, -0.04].map((y) => (
        <mesh key={y} position={[0, y, 0.075]}><sphereGeometry args={[0.012, 8, 8]} />{icing}</mesh>
      ))}
    </group>
  );
}

function Nutcracker() {
  return (
    <group position={[0, -0.04, 0]} scale={0.95}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.03, -0.12, 0]}><cylinderGeometry args={[0.022, 0.022, 0.1, 8]} /><meshStandardMaterial color="#1b1b1b" /></mesh>
      ))}
      <mesh position={[0, -0.03, 0]}><cylinderGeometry args={[0.06, 0.055, 0.12, 12]} /><meshStandardMaterial color="#c4161c" roughness={0.6} /></mesh>
      <mesh position={[0, -0.03, 0.001]}><boxGeometry args={[0.015, 0.11, 0.125]} /><meshStandardMaterial color="#f2c14e" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 0.07, 0]}><sphereGeometry args={[0.05, 14, 14]} /><meshStandardMaterial color="#f3c9a6" /></mesh>
      <mesh position={[0, 0.045, 0.04]}><boxGeometry args={[0.05, 0.025, 0.02]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.05, 0.05, 0.11, 12]} /><meshStandardMaterial color="#111" /></mesh>
      <mesh position={[0, 0.22, 0.02]}><sphereGeometry args={[0.018, 8, 8]} /><meshStandardMaterial color="#f2c14e" metalness={0.8} /></mesh>
    </group>
  );
}

function CandyCane() {
  const geo = useMemo(() => {
    const pts = [new THREE.Vector3(0, -0.15, 0), new THREE.Vector3(0, 0.06, 0), new THREE.Vector3(0.02, 0.12, 0), new THREE.Vector3(0.07, 0.14, 0), new THREE.Vector3(0.11, 0.1, 0), new THREE.Vector3(0.11, 0.06, 0)];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.022, 8, false);
  }, []);
  const tex = useMemo(() => stripeTexture(), []);
  return (
    <mesh geometry={geo} position={[-0.05, 0, 0]}>
      <meshStandardMaterial map={tex} roughness={0.35} />
    </mesh>
  );
}

function StarOrnament({ color }: { color: string }) {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(starShape(0.14, 0.06), { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }), []);
  return (
    <mesh geometry={geo} position={[0, 0, -0.015]}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} metalness={0.6} roughness={0.3} />
    </mesh>
  );
}

function Bell() {
  const geo = useMemo(() => {
    const pts = [[0, 0.11], [0.03, 0.105], [0.05, 0.08], [0.06, 0.03], [0.075, -0.03], [0.1, -0.07], [0.105, -0.085], [0, -0.085]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 24);
  }, []);
  return (
    <group>
      <mesh geometry={geo}><meshStandardMaterial color="#e8b84a" metalness={0.9} roughness={0.25} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, -0.1, 0]}><sphereGeometry args={[0.025, 10, 10]} /><meshStandardMaterial color="#c58f1c" metalness={0.9} /></mesh>
      <mesh position={[0, 0.08, 0.06]} rotation={[0.3, 0, 0]}><torusGeometry args={[0.035, 0.012, 6, 16]} /><meshStandardMaterial color="#c4161c" /></mesh>
    </group>
  );
}

function Snowflake() {
  const mat = <meshStandardMaterial color="#eaf7ff" emissive="#a9dcff" emissiveIntensity={0.6} />;
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}>
          <mesh>{<boxGeometry args={[0.26, 0.018, 0.018]} />}{mat}</mesh>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.08, 0, 0]}>
              <mesh rotation={[0, 0, 0.8]}><boxGeometry args={[0.06, 0.012, 0.012]} />{mat}</mesh>
              <mesh rotation={[0, 0, -0.8]}><boxGeometry args={[0.06, 0.012, 0.012]} />{mat}</mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

function GiftBox() {
  return (
    <group>
      <mesh><boxGeometry args={[0.17, 0.15, 0.17]} /><meshStandardMaterial color="#1f8f5a" roughness={0.5} /></mesh>
      <mesh><boxGeometry args={[0.04, 0.152, 0.172]} /><meshStandardMaterial color="#f2c14e" metalness={0.6} roughness={0.3} /></mesh>
      <mesh><boxGeometry args={[0.172, 0.152, 0.04]} /><meshStandardMaterial color="#f2c14e" metalness={0.6} roughness={0.3} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.035, 0.09, 0]} rotation={[0, 0, s * 0.6]} scale={[1, 0.6, 0.5]}>
          <torusGeometry args={[0.03, 0.012, 6, 14]} />
          <meshStandardMaterial color="#f2c14e" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function Heart() {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(heartShape(0.12), { depth: 0.04, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), []);
  return (
    <mesh geometry={geo} position={[0, 0, -0.02]}>
      <meshPhysicalMaterial color="#e3193a" roughness={0.25} clearcoat={1} />
    </mesh>
  );
}
