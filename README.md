# ImportaCoche

Web interactiva para calcular el coste total de importar un coche a España, planificar la ruta de
recogida y gestionar la cita previa de la ITV.

> 📘 **¿Vas a editar o desplegar el proyecto?** Lee [DOCUMENTACION.md](./DOCUMENTACION.md):
> estructura completa, dónde editar cada cosa y guía de despliegue paso a paso (Vercel, VPS…).

## Funcionalidades

- **Analizador de anuncios**: pega un enlace (o el texto) de un anuncio de mobile.de / AutoScout24
  y la app extrae automáticamente precio, primera matriculación, kilómetros, combustible, potencia
  y emisiones de CO₂.
- **Calculadora de importación**: desglose completo con datos reales — IVA (adquisición
  intracomunitaria o importación), impuesto de matriculación IEDMT por tramos WLTP de CO₂, arancel
  de aduana, tasas DGT, placas temporales (verdes) y definitivas, ITV de identificación,
  homologación y gestoría.
- **Planificador de rutas**: geocodificación con Nominatim y cálculo de rutas alternativas con
  OSRM sobre OpenStreetMap; estima combustible, peajes y tiempo de conducción. Mapa interactivo
  con Leaflet. Sin claves de API.
- **Cita previa ITV**: directorio por comunidad autónoma con el operador concesionario y el enlace
  directo a su sistema oficial de reserva, más checklist de documentación para vehículos
  importados.
- **Blog**: artículos sobre normativa, impuestos y consejos de importación.
- **Contacto**: formulario con validación y honeypot anti-spam, datos de empresa y mapa.

## Stack

- [Next.js 15](https://nextjs.org/) (App Router, React 19, TypeScript)
- [Tailwind CSS 3](https://tailwindcss.com/)
- [Leaflet](https://leafletjs.com/) + OpenStreetMap / OSRM / Nominatim

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de producción
```

Opcional: define `NEXT_PUBLIC_SITE_URL` con el dominio público para sitemap, robots y metadatos
Open Graph.

## SEO y seguridad

- Metadatos por página, Open Graph, `sitemap.xml` y `robots.txt` generados automáticamente.
- URLs limpias (`/importar`, `/ruta`, `/itv`, `/blog/<slug>`, `/contacto`).
- Cabeceras de seguridad (HSTS, CSP, nosniff, frame-options, referrer-policy) en `next.config.mjs`.
- El formulario de contacto no persiste datos personales (RGPD por diseño); el envío real de
  correo se integra en `app/api/contact/route.ts`.
- Sirve siempre bajo HTTPS en producción (Vercel/Netlify lo hacen por defecto; HSTS ya está activo).

## Aviso

Las estimaciones fiscales son orientativas (tasas DGT y tramos IEDMT vigentes). La base imponible
definitiva del IEDMT la determina Hacienda con sus tablas de valoración. No constituye
asesoramiento fiscal.
