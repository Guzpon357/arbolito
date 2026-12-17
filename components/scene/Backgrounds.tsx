"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneStyle } from "@/lib/config";
import { dotTexture, makePointsGeometry, seeded, twinkleMaterial } from "./shared";

export const SCENE_COLORS: Record<SceneStyle["id"], { top: string; horizon: string; fog: string }> = {
  montana: { top: "#07122b", horizon: "#3e5f97", fog: "#2b4677" },
  sala: { top: "#1b0d08", horizon: "#3a1a10", fog: "#2a120a" },
  aurora: { top: "#030914", horizon: "#123a4a", fog: "#0d2433" },
  estrellas: { top: "#02040d", horizon: "#16224a", fog: "#111a38" },
};

function Sky({ top, horizon }: { top: string; horizon: string }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { uTop: { value: new THREE.Color(top) }, uHor: { value: new THREE.Color(horizon) } },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
        fragmentShader: `uniform vec3 uTop; uniform vec3 uHor; varying vec3 vP;
          void main(){ float h = clamp(vP.y * 1.6 + 0.05, 0., 1.); gl_FragColor = vec4(mix(uHor, uTop, pow(h, 0.7)), 1.); }`,
      }),
    [top, horizon]
  );
  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[80, 32, 16]} />
    </mesh>
  );
}

function StarsField({ count = 600 }: { count?: number }) {
  const mat = useMemo(() => twinkleMaterial(), []);
  const geo = useMemo(() => {
    const rnd = seeded(99);
    const pos: number[] = [], ph: number[] = [], sz: number[] = [], col: number[] = [];
    for (let i = 0; i < count; i++) {
      const a = rnd() * Math.PI * 2;
      const el = 0.12 + rnd() * 1.3;
      const r = 70;
      pos.push(Math.cos(a) * Math.cos(el) * r, Math.sin(el) * r, Math.sin(a) * Math.cos(el) * r);
      ph.push(rnd());
      sz.push(0.6 + rnd() * 1.4);
      col.push(1, 1, 1);
    }
    return makePointsGeometry(pos, { aPhase: { data: ph, size: 1 }, aSize: { data: sz, size: 1 }, aColor: { data: col, size: 3 } });
  }, [count]);
  useFrame(({ clock }) => (mat.uniforms.uTime.value = clock.elapsedTime));
  return <points geometry={geo} material={mat} />;
}

function Mountains({ color = "#2a3b63", snow = "#e9f0ff", sunset = false }: { color?: string; snow?: string; sunset?: boolean }) {
  const peaks = useMemo(() => {
    const rnd = seeded(3);
    return Array.from({ length: 20 }).map((_, i) => {
      const a = (i / 20) * Math.PI * 2 + rnd() * 0.3;
      const d = 40 + rnd() * 12;
      const h = 6 + rnd() * 7;
      const r = 9 + rnd() * 8;
      return { x: Math.cos(a) * d, z: Math.sin(a) * d, h, r, rot: rnd() * 3 };
    });
  }, []);
  return (
    <group>
      {peaks.map((p, i) => (
        <group key={i} position={[p.x, -0.5, p.z]} rotation={[0, p.rot, 0]}>
          <mesh position={[0, p.h / 2, 0]}>
            <coneGeometry args={[p.r, p.h, 6]} />
            <meshStandardMaterial color={color} flatShading roughness={1} />
          </mesh>
          <mesh position={[0, p.h * 0.83, 0]}>
            <coneGeometry args={[p.r * 0.34 + 0.05, p.h * 0.34, 6]} />
            <meshStandardMaterial color={snow} emissive={sunset ? "#ff9a5a" : "#000"} emissiveIntensity={sunset ? 0.25 : 0} flatShading roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function PineForest() {
  const mesh = useMemo(() => {
    const rnd = seeded(11);
    const N = 140;
    const m = new THREE.InstancedMesh(new THREE.ConeGeometry(0.6, 2.2, 7), new THREE.MeshStandardMaterial({ color: "#163a35", roughness: 1, flatShading: true }), N);
    const o = new THREE.Object3D();
    for (let i = 0; i < N; i++) {
      const a = rnd() * Math.PI * 2;
      const d = 11 + rnd() * 16;
      const s = 0.7 + rnd() * 1.4;
      o.position.set(Math.cos(a) * d, 1.1 * s - 0.1, Math.sin(a) * d);
      o.scale.set(s, s, s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    return m;
  }, []);
  return <primitive object={mesh} />;
}

function SnowGround({ color = "#c9d8ef" }: { color?: string }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <circleGeometry args={[60, 48]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
  );
}

export function Snow({ count = 1400 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const { geo, speed } = useMemo(() => {
    const rnd = seeded(42);
    const pos: number[] = [];
    const speed: number[] = [];
    for (let i = 0; i < count; i++) {
      pos.push((rnd() - 0.5) * 30, rnd() * 14, (rnd() - 0.5) * 30);
      speed.push(0.3 + rnd() * 0.6);
    }
    return { geo: makePointsGeometry(pos, {}), speed };
  }, [count]);
  useFrame(({ clock }, dt) => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      let y = p.getY(i) - speed[i] * dt;
      if (y < 0) y += 14;
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(t * 0.7 + i) * 0.002);
    }
    p.needsUpdate = true;
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.08} map={dotTexture()} transparent opacity={0.85} depthWrite={false} color="#ffffff" />
    </points>
  );
}

function Aurora() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false,
        uniforms: { uTime: { value: 0 } },
        vertexShader: `varying vec2 vUv; uniform float uTime; void main(){ vUv = uv; vec3 p = position; p.z += sin(p.x * 0.15 + uTime * 0.3) * 4.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.); }`,
        fragmentShader: `varying vec2 vUv; uniform float uTime;
          void main(){
            float band = sin(vUv.x * 18.0 + uTime * 0.6) * 0.5 + 0.5;
            float fade = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.55, 1.0, vUv.y));
            float edge = smoothstep(0.0, 0.1, vUv.x) * (1.0 - smoothstep(0.9, 1.0, vUv.x));
            vec3 c = mix(vec3(0.1, 1.0, 0.55), vec3(0.55, 0.25, 1.0), vUv.y);
            gl_FragColor = vec4(c * (0.35 + 0.65 * band) * fade * edge * 0.8, 1.0);
          }`,
      }),
    []
  );
  useFrame(({ clock }) => (mat.uniforms.uTime.value = clock.elapsedTime));
  return (
    <group>
      {[[-0.4, 26], [0.9, 30], [2.6, 28]].map(([rot, y], i) => (
        <mesh key={i} material={mat} position={[0, y as number, 0]} rotation={[0, rot as number, 0]}>
          <planeGeometry args={[110, 22, 64, 1]} />
        </mesh>
      ))}
    </group>
  );
}

function LivingRoom() {
  const floorTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    const rnd = seeded(8);
    for (let i = 0; i < 8; i++) {
      const l = 30 + rnd() * 12;
      g.fillStyle = `hsl(24, 55%, ${l}%)`;
      g.fillRect(0, i * 32, 256, 32);
      g.fillStyle = "rgba(0,0,0,0.35)";
      g.fillRect(0, i * 32, 256, 2);
      g.fillRect(((i * 97) % 256), i * 32, 2, 32);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 6);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const bokeh = useMemo(() => {
    const rnd = seeded(14);
    const pos: number[] = [], ph: number[] = [], sz: number[] = [], col: number[] = [];
    const cols = ["#ffcf7a", "#ff8a5a", "#ffe9b0"].map((c) => new THREE.Color(c));
    for (let i = 0; i < 90; i++) {
      const a = rnd() * Math.PI * 2;
      pos.push(Math.cos(a) * 15, 2 + rnd() * 8, Math.sin(a) * 15);
      ph.push(rnd());
      sz.push(3 + rnd() * 4);
      const c = cols[i % 3];
      col.push(c.r * 0.5, c.g * 0.5, c.b * 0.5);
    }
    return makePointsGeometry(pos, { aPhase: { data: ph, size: 1 }, aSize: { data: sz, size: 1 }, aColor: { data: col, size: 3 } });
  }, []);
  const mat = useMemo(() => twinkleMaterial(), []);
  useFrame(({ clock }) => (mat.uniforms.uTime.value = clock.elapsedTime * 0.3));
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial map={floorTex} roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[3.3, 64]} />
        <meshStandardMaterial color="#1d3b2a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[3.05, 3.15, 64]} />
        <meshStandardMaterial color="#b8893a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 6, 0]}>
        <cylinderGeometry args={[16, 16, 14, 32, 1, true]} />
        <meshStandardMaterial color="#4a1c16" side={THREE.BackSide} roughness={1} />
      </mesh>
      <points geometry={bokeh} material={mat} />
      <pointLight position={[-4, 1.5, -3]} color="#ff9a4a" intensity={6} distance={12} />
    </group>
  );
}

function Moon() {
  return (
    <group position={[-22, 24, -40]}>
      <mesh>
        <sphereGeometry args={[2.4, 24, 24]} />
        <meshBasicMaterial color="#fff6dc" />
      </mesh>
      <sprite scale={[14, 14, 1]}>
        <spriteMaterial map={dotTexture()} color="#fff1c4" transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

export function Background({ scene }: { scene: SceneStyle["id"] }) {
  const c = SCENE_COLORS[scene];
  return (
    <group>
      <Sky top={c.top} horizon={c.horizon} />
      <fog attach="fog" args={[c.fog, 18, 70]} />
      {scene === "montana" && (
        <>
          <StarsField count={350} />
          <Mountains color="#2c406e" sunset />
          <PineForest />
          <SnowGround />
          <Snow />
        </>
      )}
      {scene === "aurora" && (
        <>
          <StarsField count={500} />
          <Aurora />
          <Mountains color="#13283a" snow="#c6dcef" />
          <PineForest />
          <SnowGround color="#a9c2d8" />
          <Snow count={700} />
        </>
      )}
      {scene === "estrellas" && (
        <>
          <StarsField count={1200} />
          <Moon />
          <PineForest />
          <SnowGround color="#aab9d8" />
          <Snow count={500} />
        </>
      )}
      {scene === "sala" && <LivingRoom />}
    </group>
  );
}
