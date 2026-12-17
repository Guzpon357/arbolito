import Link from "next/link";
import { BRAND } from "@/lib/config";
export const metadata = { title: `Términos · ${BRAND.name}` };
export default function Page() {
  return (
    <main className="app page">
      <h1>Términos</h1>
      <p className="muted" style={{ lineHeight: 1.6 }}>
        {BRAND.name} es un servicio de entretenimiento para crear árboles de Navidad virtuales y recibir mensajes. No publiques contenido ofensivo, ilegal ni datos de terceros.
        El dueño de cada árbol puede retirar mensajes. Los regalos de apertura y Pro son compras digitales que se activan tras confirmar el pago; si un pago no puede verificarse, no se activa.
        Podemos retirar árboles o mensajes que incumplan estas normas. Edita este texto con tus propios datos antes de publicar.
      </p>
      <Link href="/" className="text-link">← {BRAND.name}</Link>
    </main>
  );
}
