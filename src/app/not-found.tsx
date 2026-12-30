import Link from "next/link";

export default function NotFound() {
  return (
    <main className="app narrow">
      <h1>No encontramos esta página</h1>
      <p>Puede que el enlace esté mal escrito o que no tengas acceso. <Link href="/">Volver al inicio</Link></p>
    </main>
  );
}
