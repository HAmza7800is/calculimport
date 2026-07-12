import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { UserProvider } from "@/components/UserContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://importa-coche.example.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ImportaCoche — Calcula el coste de importar tu coche a España",
    template: "%s | ImportaCoche",
  },
  description:
    "Calculadora de costes de importación de vehículos a España (IVA, impuesto de matriculación, tasas DGT), planificador de rutas con peajes y combustible, y cita previa ITV por comunidad autónoma.",
  keywords: [
    "importar coche",
    "importar coche Alemania",
    "impuesto matriculación",
    "IEDMT",
    "calculadora importación coche",
    "cita ITV",
    "matrícula temporal",
    "placas verdes",
  ],
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "ImportaCoche",
    title: "ImportaCoche — Importa tu coche a España sin sorpresas",
    description:
      "Calcula impuestos y tasas reales, planifica la ruta de recogida y reserva tu cita ITV. Todo en un solo sitio.",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${inter.variable} bg-black`}>
      <body className="flex min-h-screen flex-col font-sans">
        <UserProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </UserProvider>
      </body>
    </html>
  );
}
