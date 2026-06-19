/**
 * ============================================================
 * CONFIGURACIÓN EDITABLE DE LA WEB
 * ------------------------------------------------------------
 * Cambia aquí los textos y datos de la empresa sin tocar el
 * resto del código. Otros puntos de personalización:
 *
 *  - Colores y tipografía .... tailwind.config.ts (paleta "brand")
 *  - Textos de la portada .... app/page.tsx
 *  - Artículos del blog ...... lib/blogPosts.ts
 *  - Tasas e impuestos ....... lib/importCalc.ts (constante FEES)
 *  - Directorio ITV .......... lib/itvData.ts
 *  - Ajustes en caliente ..... panel /admin → Configuración
 * ============================================================
 */

export const SITE_CONFIG = {
  /** Nombre del sitio (marca). */
  name: "ImportaCoche",

  /** Descripción corta usada en pies de página y metadatos. */
  tagline:
    "La herramienta todo-en-uno para importar tu coche a España: costes reales, rentabilidad, ruta de recogida y cita ITV.",

  /** Datos de la empresa (footer y página de contacto). */
  company: {
    legalName: "ImportaCoche S.L.",
    address: "Calle de la Automoción 12, 28045 Madrid",
    email: "info@importacoche.es",
    phone: "+34 910 000 000",
    phoneHref: "tel:+34910000000",
    schedule: "Lunes a viernes, 9:00 – 18:00",
    /** Coordenadas del mapa de la página de contacto. */
    map: { lat: 40.403, lon: -3.6923 },
  },
} as const;
