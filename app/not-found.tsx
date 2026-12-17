import Link from "next/link";
export default function NotFound() {
  return (
    <main className="app page center">
      <h1>🎄 404</h1>
      <p className="muted">Este árbol no existe · This tree doesn&apos;t exist</p>
      <Link href="/crear" className="btn" style={{ textDecoration: "none", marginTop: 20 }}>Crear mi árbol</Link>
    </main>
  );
}
