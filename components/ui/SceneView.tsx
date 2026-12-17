"use client";
import dynamic from "next/dynamic";
import type { TreeSceneProps } from "@/components/scene/TreeScene";

const TreeScene = dynamic(() => import("@/components/scene/TreeScene"), {
  ssr: false,
  loading: () => <div className="loading">🎄</div>,
});

export default function SceneView(props: TreeSceneProps) {
  return <TreeScene {...props} />;
}
