import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-28 text-center">
      <p className="text-7xl font-extrabold text-brand-200">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Página no encontrada</h1>
      <p className="mt-2 max-w-md text-slate-600">
        La página que buscas no existe o ha cambiado de dirección.
      </p>
      <Link href="/" className="btn-primary mt-8">Volver al inicio</Link>
    </div>
  );
}
