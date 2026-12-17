"use client";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense } from "react";
import { TREE_STYLES, type TreeLook } from "@/lib/config";
import { Background } from "./Backgrounds";
import { Ornaments, type OrnamentItem } from "./Ornaments";
import { Foliage, Spiral, Topper, TwinkleLights } from "./Tree";
import { Train } from "./Train";

export type TreeSceneProps = {
  look: TreeLook;
  items: OrnamentItem[];
  onPick?: (id: string) => void;
  highlight?: string;
  autoRotate?: boolean;
  compact?: boolean;
};

export default function TreeScene({ look, items, onPick, highlight, autoRotate = true, compact }: TreeSceneProps) {
  const style = TREE_STYLES.find((s) => s.id === look.tree) || TREE_STYLES[0];
  const indoor = look.scene === "sala";
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, compact ? 3.4 : 3.1, compact ? 10.5 : 11], fov: 42, near: 0.1, far: 300 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
    >
      <Suspense fallback={null}>
        <Background scene={look.scene} />
        <hemisphereLight args={[indoor ? "#ffd9b0" : "#bcd4ff", indoor ? "#3a1a0a" : "#1a2a44", indoor ? 1.1 : 1.3]} />
        <directionalLight position={[4, 8, 6]} intensity={indoor ? 1.2 : 1.6} color={indoor ? "#ffd2a0" : "#ffffff"} />
        <directionalLight position={[-5, 3, -4]} intensity={0.5} color={indoor ? "#ff9a5a" : "#7fa6ff"} />
        <pointLight position={[0, 2.5, 3]} intensity={2} distance={8} color="#ffe2b0" />

        <Foliage style={style} />
        <TwinkleLights />
        <Spiral />
        <Topper kind={look.topper} />
        <Ornaments items={items} onPick={onPick} highlight={highlight} />
        {look.train && <Train />}

        <OrbitControls
          target={[0, 2.45, 0]}
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 2.45}
          maxPolarAngle={Math.PI / 2.05}
          autoRotate={autoRotate}
          autoRotateSpeed={0.55}
          rotateSpeed={0.6}
          enableDamping
        />
      </Suspense>
    </Canvas>
  );
}
