import Link from "next/link";
import { BRAND } from "@/lib/config";
export const metadata = { title: `Privacidad · ${BRAND.name}` };
export default function Page() {
  return (
    <main className="app page">
      <h1>Privacidad</h1>
      <p className="muted" style={{ lineHeight: 1.6 }}>
        Guardamos el nombre de tu árbol, los mensajes que te dejan (con el nombre que escribe cada persona) y, si compras algo, tu nombre y el número de operación del pago.
        No pedimos correo ni teléfono. Tu código de acceso se guarda cifrado (hash) y una cookie en tu navegador te reconoce como dueño. No vendemos datos.
        Edita este texto con tus propios datos de contacto antes de publicar.
      </p>
      <Link href="/" className="text-link">← {BRAND.name}</Link>
    </main>
  );
}
