# ImportaCoche

Plataforma completa para **importar vehículos a España**: calculadora de costes, analizador de rentabilidad, inteligencia comercial por ciudad, planificador de rutas, citas ITV con tiempos de espera, blog, cuentas de usuario y panel de administración.

> 🚀 **Inicio en 5 minutos:** [INSTALL.md](./INSTALL.md)  
> 📘 **Guía completa:** [DOCUMENTACION.md](./DOCUMENTACION.md)

## Funcionalidades

| Módulo | Ruta | Descripción |
|---|---|---|
| Calculadora | `/importar` | Analiza anuncios (20+ portales), calcula IVA, IEDMT, tasas DGT, placas. Guarda cálculos y vehículos. |
| Rentabilidad | `/rentabilidad` | Coste final vs precio de venta, beneficio, margen, precios por plataforma. |
| Mercado | `/mercado` | Probabilidad de venta por ciudad (población, demanda, segmento, precio). |
| Rutas | `/ruta` | OSRM + Leaflet: rutas alternativas, combustible, peajes. Guarda rutas. |
| ITV | `/itv` | Espera media por ciudad, saturación, enlaces oficiales de cita previa. |
| Cuenta | `/cuenta` | Registro, login, recuperación de contraseña. |
| Perfil | `/perfil` | Cálculos, vehículos, rutas, favoritos, búsquedas, citas, ajustes. |
| Admin | `/admin` | Usuarios, esperas ITV, datos de mercado, estadísticas, configuración global. |
| Blog | `/blog` | Artículos sobre normativa y trámites. |
| Contacto | `/contacto` | Formulario, datos de empresa, mapa. |

## Inicio rápido (Visual Studio Code)

1. Abre la carpeta `importa-coche` en VS Code.
2. Instala extensiones recomendadas (Tailwind, Prisma, ESLint) si VS Code te lo sugiere.
3. En la terminal integrada:

```bash
npm install
cp .env.example .env          # Windows: copy .env.example .env
npm run setup                 # crea la base de datos y datos iniciales
npm run dev                   # http://localhost:3000
```

4. **Admin de prueba** (creado por el seed): `admin@importacoche.es` / `admin1234` — **cámbiala en producción**.

## Scripts npm

| Comando | Uso |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm start` | Sirve la build (tras `build`) |
| `npm run setup` | `db:push` + seed (BD + admin + ciudades) |
| `npm run db:studio` | Editor visual de la base de datos (Prisma Studio) |

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 3**
- **Prisma** + **SQLite** (local) / PostgreSQL (producción)
- **bcryptjs** (contraseñas)
- **Leaflet** + OpenStreetMap / OSRM / Nominatim

## Personalización rápida

| Quiero cambiar… | Archivo |
|---|---|
| Nombre, email, teléfono de la empresa | `lib/config.ts` |
| Colores y animaciones | `tailwind.config.ts` |
| Tasas DGT e impuestos | `lib/importCalc.ts` |
| Artículos del blog | `lib/blogPosts.ts` |
| Directorio ITV estático | `lib/itvData.ts` |
| Tiempos de espera ITV (en caliente) | Panel `/admin` → Esperas ITV |
| Datos de mercado por ciudad | Panel `/admin` → Mercado |
| Conectar precios reales (Wallapop, etc.) | `lib/priceSources/` |

## Despliegue

El proyecto **requiere Node.js** (no sirve hosting estático puro).

- **Vercel** (recomendado): conecta el repo GitHub, añade `DATABASE_URL` (PostgreSQL), `NEXT_PUBLIC_SITE_URL`, `AUTH_SECRET`. Ejecuta el seed una vez.
- **VPS**: `npm run build && npm start` con PM2 + Nginx + HTTPS.

Detalle completo en [DOCUMENTACION.md](./DOCUMENTACION.md) § Despliegue.

## Seguridad

- Sesiones en cookie `httpOnly` (`ic_session`), persistidas en BD.
- Cabeceras HSTS, CSP, nosniff en `next.config.mjs`.
- APIs de admin protegidas por rol `ADMIN`.
- Formulario de contacto sin persistencia de datos (RGPD por diseño).

## Aviso legal

Las estimaciones fiscales y de mercado son **orientativas**. No constituyen asesoramiento fiscal ni garantía de venta.
