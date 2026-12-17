import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND } from "@/lib/config";
import { buildView, getTree } from "@/lib/store";
import { isOwner } from "@/lib/auth";
import TreePage from "@/components/TreePage";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tree = await getTree((await params).id);
  if (!tree) return { title: BRAND.name };
  const title = `El árbol de ${tree.name} 🎄`;
  return { title, description: "¡Cuélgale un mensaje en su árbol de Navidad!", openGraph: { title, description: "¡Cuélgale un mensaje en su árbol de Navidad!" } };
}

export default async function Page({ params }: Props) {
  const tree = await getTree((await params).id);
  if (!tree) notFound();
  const view = await buildView(tree, await isOwner(tree));
  return <TreePage initial={view} />;
}
