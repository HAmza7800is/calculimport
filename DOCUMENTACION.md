# Documentación completa de ImportaCoche

Guía para instalar, editar, ejecutar y desplegar el proyecto en **Visual Studio Code** u otro editor, sin depender de Cursor.

---

## 1. Requisitos

| Herramienta | Versión | Descarga |
|---|---|---|
| Node.js | 20 LTS recomendado | https://nodejs.org |
| npm | 9+ (incluido con Node) | — |
| Git | opcional | https://git-scm.com |
| VS Code | cualquiera reciente | https://code.visualstudio.com |

Extensiones recomendadas (`.vscode/extensions.json`):

- **Tailwind CSS IntelliSense** — clases CSS en el editor
- **Prisma** — esquema y autocompletado de modelos
- **ESLint** — calidad de código

---

## 2. Instalación paso a paso

```bash
# 1. Entra en la carpeta del proyecto
cd importa-coche

# 2. Instala dependencias (genera el cliente Prisma automáticamente)
npm install

# 3. Crea el archivo de entorno local
copy .env.example .env        # Windows
# cp .env.example .env        # Linux / macOS

# 4. Crea la base de datos y datos iniciales (admin, ciudades ITV, mercado)
npm run setup

# 5. Arranca el servidor de desarrollo
npm run dev
```

Abre **http://localhost:3000** en el navegador.

### Credenciales de administrador (seed)

| Campo | Valor por defecto |
|---|---|
| Email | `admin@importacoche.es` |
| Contraseña | `admin1234` |
| Panel | http://localhost:3000/admin |

**Cambia la contraseña del admin en producción** desde `/perfil` o elimina el usuario seed y crea uno nuevo.

---

## 3. Variables de entorno

Copia `.env.example` → `.env`. Nunca subas `.env` a git.

| Variable | Obligatoria | Descripción |
|---|---|---|
| `DATABASE_URL` | Sí | SQLite local: `file:./dev.db` (relativo a `prisma/`). Producción: URL PostgreSQL. |
| `NEXT_PUBLIC_SITE_URL` | Recomendada | URL pública (`https://www.tudominio.es`). Usada en sitemap, Open Graph y enlaces de recuperación de contraseña. |
| `AUTH_SECRET` | Recomendada | Secreto aleatorio para operaciones criptográficas. Genera uno: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

---

## 4. Estructura del proyecto

```
importa-coche/
├── app/                          # Páginas y API (Next.js App Router)
│   ├── layout.tsx                # Layout global + UserProvider + SEO
│   ├── page.tsx                  # Portada
│   ├── importar/                 # Calculadora de importación
│   ├── rentabilidad/             # Analizador de rentabilidad
│   ├── mercado/                  # Inteligencia comercial por ciudad
│   ├── ruta/                     # Planificador de rutas
│   ├── itv/                      # Cita ITV + tiempos de espera
│   ├── cuenta/                   # Login, registro, recuperar contraseña
│   ├── perfil/                   # Datos guardados del usuario
│   ├── admin/                    # Panel de administración (solo ADMIN)
│   ├── blog/                     # Blog estático
│   ├── contacto/                 # Formulario de contacto
│   └── api/
│       ├── auth/                   # register, login, logout, me, forgot, reset
│       ├── saved/[type]/           # GET/POST/DELETE datos del usuario
│       ├── user/profile/           # GET/PUT perfil y contraseña
│       ├── admin/[section]/        # API del panel admin
│       ├── extract/                # Analizador de anuncios
│       ├── market/analyze/         # Análisis de rentabilidad
│       ├── market/cities/          # Ciudades de mercado (público)
│       ├── itv/wait/               # Tiempos de espera ITV (público)
│       ├── geocode/                # Geocodificación Nominatim
│       ├── route/                  # Rutas OSRM
│       └── contact/                # Formulario de contacto
│
├── components/                   # Componentes React
│   ├── ImportTool.tsx            # Calculadora + extractor + guardar
│   ├── ProfitAnalyzer.tsx        # Rentabilidad + probabilidad
│   ├── MarketExplorer.tsx        # Probabilidad por ciudad
│   ├── RoutePlanner.tsx          # Mapa + rutas + guardar
│   ├── ItvFinder.tsx             # ITV + esperas por ciudad
│   ├── AdminPanel.tsx            # Panel de administración
│   ├── AuthForms.tsx             # Login / registro
│   ├── UserContext.tsx           # Estado de sesión global
│   ├── Navbar.tsx / Footer.tsx
│   └── ContactForm.tsx
│
├── lib/                          # Lógica de negocio (sin UI)
│   ├── config.ts                 # ⭐ Textos y datos de empresa editables
│   ├── importCalc.ts             # ⭐ Impuestos, tasas DGT, IEDMT
│   ├── adParser.ts               # ⭐ Extracción de anuncios (20+ portales)
│   ├── auth.ts                   # Sesiones, contraseñas, tokens reset
│   ├── db.ts                     # Cliente Prisma singleton
│   ├── saleProbability.ts        # Motor de probabilidad de venta
│   ├── itvData.ts                # Directorio ITV estático (operadores)
│   ├── blogPosts.ts              # ⭐ Artículos del blog
│   └── priceSources/             # Arquitectura modular de precios
│       ├── types.ts              # Interfaz PriceSource
│       ├── estimator.ts          # Estimación heurística (siempre activa)
│       └── index.ts              # Registro de plataformas
│
├── prisma/
│   ├── schema.prisma             # Esquema de base de datos
│   ├── seed.cjs                  # Datos iniciales (admin, ciudades…)
│   └── dev.db                    # SQLite local (generado, no versionar)
│
├── .env.example                  # Plantilla de variables de entorno
├── tailwind.config.ts            # ⭐ Colores, animaciones, sombras
├── next.config.mjs               # Cabeceras de seguridad (CSP, HSTS…)
├── package.json                  # Dependencias y scripts
├── README.md                     # Resumen rápido
└── DOCUMENTACION.md              # Este archivo
```

---

## 5. Base de datos (Prisma)

### Modelos principales

| Modelo | Uso |
|---|---|
| `User` | Cuentas (`role`: `USER` \| `ADMIN`) |
| `Session` | Sesiones (cookie `ic_session`) |
| `PasswordResetToken` | Recuperación de contraseña (1 hora) |
| `SavedCalculation` | Cálculos de importación guardados |
| `SavedVehicle` | Vehículos analizados |
| `SavedRoute` | Rutas de recogida |
| `Favorite` | Favoritos genéricos |
| `SearchHistory` | Historial de búsquedas |
| `AppointmentRecord` | Citas ITV apuntadas |
| `CityWaitTime` | Espera ITV por ciudad (admin) |
| `CityMarket` | Población y demanda por ciudad (admin) |
| `Setting` | Configuración global clave-valor |

### Comandos útiles

```bash
npm run db:push      # Aplica el esquema a la BD (desarrollo)
npm run db:seed      # Inserta admin + ciudades + ajustes
npm run setup        # push + seed
npm run db:studio    # Editor visual en http://localhost:5555
```

### Migrar a PostgreSQL en producción

1. En `prisma/schema.prisma`, cambia `provider = "sqlite"` → `provider = "postgresql"`.
2. Define `DATABASE_URL` con la URL de Neon, Supabase, etc.
3. Ejecuta `npm run db:push` y `npm run db:seed` contra la BD de producción (una vez).

---

## 6. Sistema de usuarios

### Flujo de autenticación

1. **Registro** (`POST /api/auth/register`) → crea usuario + sesión automática.
2. **Login** (`POST /api/auth/login`) → cookie `ic_session` (30 días, httpOnly).
3. **Logout** (`POST /api/auth/logout`) → elimina sesión y cookie.
4. **Recuperar contraseña** (`POST /api/auth/forgot`) → en desarrollo muestra el enlace en la respuesta; en producción integrar email (Resend, SendGrid…).
5. **Restablecer** (`POST /api/auth/reset`) → token de un solo uso.

### Datos guardados por usuario

| Tipo API | Contenido |
|---|---|
| `/api/saved/calculations` | Cálculos de importación |
| `/api/saved/vehicles` | Vehículos del analizador |
| `/api/saved/routes` | Rutas planificadas |
| `/api/saved/favorites` | Favoritos |
| `/api/saved/searches` | Historial de búsquedas |
| `/api/saved/appointments` | Citas ITV |

Todo requiere sesión activa; cada usuario solo ve sus propios datos.

---

## 7. Panel de administración (`/admin`)

Solo accesible con rol `ADMIN`. Pestañas:

| Pestaña | Función |
|---|---|
| Estadísticas | Contadores globales y últimas búsquedas |
| Usuarios | Cambiar rol, eliminar cuentas |
| Esperas ITV | CRUD de `CityWaitTime` (días, saturación) |
| Mercado | CRUD de `CityMarket` (población, índice demanda 0-100) |
| Configuración | Ajustes globales (`Setting`) |

### Actualizar esperas ITV desde una fuente externa

```bash
curl -X POST http://localhost:3000/api/admin/wait-times \
  -H "Content-Type: application/json" \
  -H "Cookie: ic_session=TU_TOKEN_ADMIN" \
  -d '{"items":[{"city":"Valencia","region":"Comunidad Valenciana","waitDays":12,"saturation":"MEDIA","source":"api"}]}'
```

(La cookie se obtiene iniciando sesión como admin en el navegador.)

---

## 8. Analizador de rentabilidad

**Ruta:** `/rentabilidad` · **API:** `POST /api/market/analyze`

Calcula:

- Coste total de importación (misma lógica que `/importar`)
- Precio medio de venta por plataforma (estimación heurística)
- Beneficio potencial y margen %
- Probabilidad de venta por ciudad seleccionada

### Conectar precios reales (Wallapop, coches.net…)

1. Crea `lib/priceSources/cochesnet.ts` implementando la interfaz `PriceSource` de `types.ts`.
2. Regístralo en `lib/priceSources/index.ts` dentro del array `PRICE_SOURCES`.
3. Marca `available: true` cuando la integración esté lista.

Mientras no haya API real, cada plataforma devuelve una estimación ajustada marcada como `isEstimate: true`.

---

## 9. Extractor de anuncios

**API:** `POST /api/extract` · **Lógica:** `lib/adParser.ts`

### Portales soportados (hostname)

mobile.de, AutoScout24 (varios países), coches.net, Wallapop, Milanuncios, Facebook Marketplace, Kleinanzeigen, Leboncoin, Marktplaats, 2dehands, Standvirtual, Otomoto, Autovit, Hasznaltauto, Autotrader UK.

### Campos extraídos

Marca, modelo, precio, año/mes matriculación, km, potencia (kW/CV), CO₂, combustible, cambio, equipamiento, portal de origen.

### Si el portal bloquea la lectura automática

Pega el **texto del anuncio** en el campo alternativo de la calculadora; el analizador regex + JSON-LD funciona igual.

---

## 10. Despliegue

### Opción A — Vercel (recomendada)

1. Sube el código a GitHub.
2. Importa el repo en https://vercel.com.
3. Variables de entorno en el panel:
   - `DATABASE_URL` → PostgreSQL (Neon gratis: https://neon.tech)
   - `NEXT_PUBLIC_SITE_URL` → `https://tu-dominio.es`
   - `AUTH_SECRET` → secreto aleatorio
4. Tras el primer deploy, ejecuta el seed contra la BD de producción (desde tu PC con `DATABASE_URL` apuntando a Neon, o con un script one-off en Vercel).

### Opción B — VPS (Linux)

```bash
git clone <tu-repo> importa-coche && cd importa-coche
npm install
cp .env.example .env   # edita con valores de producción
npm run setup
npm run build
npm install -g pm2
pm2 start npm --name importa-coche -- start
pm2 save && pm2 startup
```

Nginx como proxy inverso + `certbot` para HTTPS.

### Opción C — Netlify / Railway / Render

Similar a Vercel: conecta el repo, configura variables, asegura Node.js runtime.

---

## 11. Problemas frecuentes

| Problema | Solución |
|---|---|
| `ERR_CONNECTION_REFUSED` en localhost | El servidor no está arrancado. Ejecuta `npm run dev`. |
| Error `Cannot find module './NNN.js'` | Para el servidor, borra `.next`, vuelve a `npm run dev`. No mezcles `build` y `dev`. |
| `prisma generate` falla (EPERM Windows) | Cierra procesos `node` del proyecto y reintenta `npm install`. |
| Puerto 3000 ocupado | `npx next dev -p 3001` |
| mobile.de no se lee por URL | Normal: pega el texto del anuncio manualmente. |
| No puedo entrar a `/admin` | Usa `admin@importacoche.es` / `admin1234` o asigna rol ADMIN en la BD. |
| BD vacía tras clonar | Ejecuta `npm run setup`. |

---

## 12. Exportar el proyecto

Para llevarlo a otro PC sin git:

1. Copia la carpeta `importa-coche` **sin** `node_modules`, `.next` ni `prisma/dev.db`.
2. O genera un ZIP desde la raíz excluyendo esas carpetas.
3. En el nuevo PC: `npm install` → `copy .env.example .env` → `npm run setup` → `npm run dev`.

El proyecto **no depende de Cursor**: abre la carpeta en VS Code y trabaja con la terminal integrada.
