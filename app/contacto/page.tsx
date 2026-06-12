import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contacta con ImportaCoche: resolvemos tus dudas sobre importación de vehículos, impuestos de matriculación e ITV. Respuesta en menos de 24 h laborables.",
  alternates: { canonical: "/contacto" },
};

export default function ContactoPage() {
  return (
    <div className="container-page py-12">
      <header className="max-w-3xl animate-fade-up">
        <span className="badge">Contacto</span>
        <h1 className="section-title mt-3">¿Hablamos?</h1>
        <p className="mt-3 text-lg text-slate-600">
          ¿Dudas sobre tu importación? Escríbenos y te ayudamos con los números, los trámites o el
          viaje de recogida.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <section className="card p-6 sm:p-8 lg:col-span-3">
          <h2 className="text-xl font-bold text-slate-900">Envíanos un mensaje</h2>
          <div className="mt-5">
            <ContactForm />
          </div>
        </section>

        <aside className="space-y-6 lg:col-span-2">
          <section className="card p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">ImportaCoche S.L.</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700">
              <li className="flex gap-3">
                <span aria-hidden>📍</span> Calle de la Automoción 12, 28045 Madrid
              </li>
              <li className="flex gap-3">
                <span aria-hidden>✉️</span>
                <a className="text-brand-600 hover:underline" href="mailto:info@importacoche.es">info@importacoche.es</a>
              </li>
              <li className="flex gap-3">
                <span aria-hidden>📞</span>
                <a className="text-brand-600 hover:underline" href="tel:+34910000000">+34 910 000 000</a>
              </li>
              <li className="flex gap-3">
                <span aria-hidden>🕘</span> Lunes a viernes, 9:00 – 18:00
              </li>
            </ul>
          </section>

          <section className="card overflow-hidden">
            <iframe
              title="Ubicación de ImportaCoche en Madrid"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-3.7058%2C40.3960%2C-3.6788%2C40.4100&layer=mapnik&marker=40.4030%2C-3.6923"
              className="h-72 w-full border-0"
              loading="lazy"
            />
          </section>
        </aside>
      </div>
    </div>
  );
}
