import type { OrnamentId, TreeLook } from "./config";

export type Tree = {
  id: string;
  name: string;
  codeHash: string;
  tag: string; // etiqueta única para el reto de vídeo (#arbolito #xxxxxxx)
  createdAt: number;
  revealAt: number; // cuándo se abren los mensajes (Navidad)
  look: TreeLook;
  pro: boolean;
  proUntil?: number;
  openedEarly: boolean;
  gifts: { giftId: string; from: string; at: number }[];
  future?: { text: string; at: number };
};

export type Message = {
  id: string;
  author: string;
  text: string;
  ornament: OrnamentId;
  createdAt: number;
};

export type Order = {
  id: string;
  treeId: string;
  kind: "gift" | "pro";
  giftId?: string;
  from: string;
  amount: number;
  opCode: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
};

export type VideoSubmission = {
  id: string;
  treeId: string;
  url: string;
  status: "pending" | "approved" | "rejected";
  createdAt: number;
};

/** Lo que recibe el navegador. El texto de los mensajes solo va si quien mira es el dueño y ya se abrieron. */
export type PublicMessage = Omit<Message, "text"> & { text?: string };

export type TreeView = {
  id: string;
  name: string;
  tag: string;
  look: TreeLook;
  pro: boolean;
  revealAt: number;
  revealed: boolean; // los mensajes ya se pueden leer
  closed: boolean; // ya no se aceptan mensajes
  isOwner: boolean;
  count: number;
  messages: PublicMessage[];
  gifts: Tree["gifts"];
  future?: { text?: string; at: number };
  pendingVideo?: boolean;
};
