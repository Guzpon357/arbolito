"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const R = 2.6;

export function Train() {
  const cars = useRef<(THREE.Group | null)[]>([]);
  const sleepers = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.03, 0.42), new THREE.MeshStandardMaterial({ color: "#6b3a1c", roughness: 1 }), 72);
    const o = new THREE.Object3D();
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      o.position.set(Math.cos(a) * R, 0.015, Math.sin(a) * R);
      o.rotation.set(0, -a, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    return m;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.22;
    cars.current.forEach((g, i) => {
      if (!g) return;
      const a = t - i * 0.2;
      g.position.set(Math.cos(a) * R, 0.04, Math.sin(a) * R);
      g.rotation.y = -a; // mirando en la dirección del movimiento
    });
  });

  const rail = (r: number) => (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.045, 0]}>
      <torusGeometry args={[r, 0.022, 6, 120]} />
      <meshStandardMaterial color="#d9a441" metalness={0.8} roughness={0.35} />
    </mesh>
  );

  return (
    <group>
      <primitive object={sleepers} />
      {rail(R - 0.13)}
      {rail(R + 0.13)}
      {[Engine, CoalCar, LogCar, TreeCar].map((Car, i) => (
        <group key={i} ref={(g) => { cars.current[i] = g; }}>
          {/* el carro avanza en +Z local por la tangente; lo giramos para que el largo vaya en esa dirección */}
          <group rotation={[0, 0, 0]}>
            <Car />
          </group>
        </group>
      ))}
    </group>
  );
}

const Wheels = ({ color = "#c4161c" }: { color?: string }) => (
  <>
    {[-0.09, 0.09].map((z) =>
      [-1, 1].map((s) => (
        <mesh key={`${z}${s}`} position={[s * 0.13, 0.05, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.03, 14]} />
          <meshStandardMaterial color={color} metalness={0.4} roughness={0.5} />
        </mesh>
      ))
    )}
  </>
);

function Engine() {
  return (
    <group>
      <Wheels />
      <mesh position={[0, 0.17, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.3, 16]} />
        <meshStandardMaterial color="#123b2a" metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.17, 0.215]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.02, 16]} />
        <meshStandardMaterial color="#d9a441" metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.32, 0.14]}>
        <cylinderGeometry args={[0.035, 0.025, 0.12, 10]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <mesh position={[0, 0.22, -0.14]}>
        <boxGeometry args={[0.26, 0.26, 0.16]} />
        <meshStandardMaterial color="#b3141f" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.37, -0.14]}>
        <boxGeometry args={[0.3, 0.03, 0.2]} />
        <meshStandardMaterial color="#123b2a" />
      </mesh>
      <mesh position={[0, 0.06, 0.06]}>
        <boxGeometry args={[0.24, 0.05, 0.5]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <pointLight position={[0, 0.2, 0.3]} color="#ffd48a" intensity={0.6} distance={1.2} />
    </group>
  );
}

const Base = ({ color }: { color: string }) => (
  <>
    <Wheels />
    <mesh position={[0, 0.15, 0]}>
      <boxGeometry args={[0.26, 0.16, 0.32]} />
      <meshStandardMaterial color={color} roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.235, 0]}>
      <boxGeometry args={[0.28, 0.02, 0.34]} />
      <meshStandardMaterial color="#d9a441" metalness={0.7} roughness={0.3} />
    </mesh>
  </>
);

function CoalCar() {
  return (
    <group>
      <Base color="#c4161c" />
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[((i % 3) - 1) * 0.07, 0.27, (Math.floor(i / 3) - 1) * 0.08]}>
          <dodecahedronGeometry args={[0.05, 0]} />
          <meshStandardMaterial color="#1c1c1c" roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function LogCar() {
  return (
    <group>
      <Base color="#1f7a43" />
      {[[-0.06, 0.28], [0.06, 0.28], [0, 0.35]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.3, 10]} />
          <meshStandardMaterial color="#e6d3b3" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function TreeCar() {
  return (
    <group>
      <Base color="#f1ebe0" />
      <mesh position={[0, 0.36, 0]}>
        <coneGeometry args={[0.08, 0.22, 10]} />
        <meshStandardMaterial color="#2c8a4a" />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <octahedronGeometry args={[0.025]} />
        <meshStandardMaterial color="#ffd54a" emissive="#ffb300" />
      </mesh>
    </group>
  );
}
