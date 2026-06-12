# Documentación de ImportaCoche

Guía completa para instalar, editar, ejecutar y desplegar el proyecto en tu propio hosting.

---

## 1. Requisitos

| Herramienta | Versión mínima | Descarga |
|---|---|---|
| Node.js | 18.18 (recomendado 20 LTS o superior) | https://nodejs.org |
| npm | 9 (viene con Node) | — |
| Git (opcional, para subir a GitHub) | cualquiera reciente | https://git-scm.com |

Comprueba que están instalados:

```bash
node --version
npm --version
```

---

## 2. Obtener el código

El proyecto vive en `C:\Users\asck0\importa-coche`. Tienes tres formas de llevártelo:

- **Ya está en tu ordenador**: puedes trabajar directamente en esa carpeta.
- **ZIP**: copia el archivo `importa-coche.zip` (generado en tu Escritorio) a cualquier otro equipo y descomprímelo. No incluye `node_modules` ni `.next` (se regeneran con `npm install`).
- **GitHub** (recomendado para hosting): crea un repositorio vacío en https://github.com/new y ejecuta dentro de la carpeta del proyecto:

```bash
git remote add origin https://github.com/TU_USUARIO/importa-coche.git
git push -u origin master
```

> El repositorio git ya está inicializado con un commit que contiene todo el código.

---

## 3. Instalar y ejecutar en local

```bash
cd importa-coche
npm install        # instala las dependencias (solo la primera vez)
npm run dev        # servidor de desarrollo en http://localhost:3000
```

- `npm run dev` recarga automáticamente al guardar cambios.
- `npm run build` genera la versión optimizada de producción.
- `npm start` sirve esa versión de producción (requiere haber hecho `build` antes).

> Importante: no ejecutes `npm run build` mientras `npm run dev` está corriendo (comparten la carpeta `.next` y se corrompe la caché). Si te pasa: para el servidor, borra la carpeta `.next` y vuelve a arrancar.

---

## 4. Estructura del proyecto

```
importa-coche/
├── app/                        # Rutas y páginas (App Router de Next.js)
│   ├── layout.tsx              # Plantilla global: <head>, metadatos SEO, Navbar y Footer
│   ├── page.tsx                # Portada (/)
│   ├── globals.css             # Estilos globales y clases reutilizables (Tailwind)
│   ├── not-found.tsx           # Página 404
│   ├── sitemap.ts              # Genera /sitemap.xml automáticamente
│   ├── robots.ts               # Genera /robots.txt automáticamente
│   ├── importar/page.tsx       # Página de la calculadora de importación
│   ├── ruta/page.tsx           # Página del planificador de rutas
│   ├── itv/page.tsx            # Página de cita previa ITV
│   ├── blog/page.tsx           # Listado del blog
│   ├── blog/[slug]/page.tsx    # Página de cada artículo (URL = su "slug")
│   ├── contacto/page.tsx       # Página de contacto
│   └── api/                    # Endpoints del servidor (backend)
│       ├── extract/route.ts    #   POST /api/extract — analiza anuncios (URL o texto)
│       ├── geocode/route.ts    #   GET  /api/geocode — busca coordenadas (Nominatim)
│       ├── route/route.ts      #   POST /api/route   — calcula rutas (OSRM)
│       └── contact/route.ts    #   POST /api/contact — recibe el formulario de contacto
│
├── components/                 # Componentes React reutilizables
│   ├── Navbar.tsx              # Barra de navegación superior (responsive)
│   ├── Footer.tsx              # Pie de página con datos de la empresa
│   ├── ImportTool.tsx          # Calculadora completa: extractor + formulario + desglose
│   ├── RoutePlanner.tsx        # Planificador con mapa Leaflet y rutas alternativas
│   ├── ItvFinder.tsx           # Buscador de operadores ITV por región
│   └── ContactForm.tsx         # Formulario de contacto con validación
│
├── lib/                        # Lógica de negocio y datos (sin interfaz)
│   ├── importCalc.ts           # ⭐ Cálculo de impuestos: IVA, IEDMT, tasas DGT, totales
│   ├── adParser.ts             # ⭐ Extracción de datos de anuncios (marca, precio, CO₂…)
│   ├── itvData.ts              # ⭐ Directorio ITV por comunidad (enlaces de cita previa)
│   └── blogPosts.ts            # ⭐ Artículos del blog (añade los tuyos aquí)
│
├── next.config.mjs             # Configuración de Next.js + cabeceras de seguridad (CSP, HSTS…)
├── tailwind.config.ts          # Tema visual: colores de marca, animaciones, sombras
├── package.json                # Dependencias y scripts (dev, build, start)
├── tsconfig.json               # Configuración de TypeScript
└── README.md                   # Resumen rápido del proyecto
```

### Dónde editar cada cosa

| Quiero cambiar… | Archivo |
|---|---|
| Tasas DGT, porcentajes de impuestos, precios medios | `lib/importCalc.ts` (constante `FEES` y función `iedmtRate`) |
| Enlaces y operadores de ITV | `lib/itvData.ts` |
| Añadir/editar artículos del blog | `lib/blogPosts.ts` (añade un objeto al array `BLOG_POSTS`) |
| Datos de la empresa (dirección, teléfono, email) | `components/Footer.tsx` y `app/contacto/page.tsx` |
| Colores y tipografía | `tailwind.config.ts` (paleta `brand`) |
| Textos de la portada | `app/page.tsx` |
| Metadatos SEO globales | `app/layout.tsx` |
| Dominio público del sitio | variable de entorno `NEXT_PUBLIC_SITE_URL` |

---

## 5. Variables de entorno

Solo hay una, y es opcional en local pero recomendable en producción:

| Variable | Para qué sirve | Ejemplo |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Dominio público usado en sitemap.xml, robots.txt y Open Graph | `https://www.tudominio.es` |

En local puedes crear un archivo `.env.local` en la raíz:

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

En el hosting se configura desde su panel (ver más abajo).

---

## 6. Desplegar en tu propio hosting

Este proyecto **necesita un servidor Node.js** (no vale un hosting estático puro) porque las
API de análisis de anuncios, rutas y contacto se ejecutan en el servidor.

### Opción A — Vercel (recomendada, gratis para empezar)

Es la plataforma de los creadores de Next.js; el despliegue es automático.

1. Sube el código a GitHub (apartado 2).
2. Entra en https://vercel.com, regístrate con tu cuenta de GitHub.
3. "Add New Project" → selecciona el repositorio `importa-coche` → Deploy (no hay que tocar nada).
4. En *Settings → Environment Variables* añade `NEXT_PUBLIC_SITE_URL` con tu dominio.
5. En *Settings → Domains* conecta tu dominio propio. El HTTPS se activa solo.

Cada `git push` despliega automáticamente la nueva versión.

### Opción B — Netlify / Railway / Render

Muy similar: conecta el repositorio de GitHub, detectan Next.js automáticamente y despliegan.
Añade la variable `NEXT_PUBLIC_SITE_URL` en su panel de configuración.

### Opción C — VPS propio (Linux con Node)

Para un servidor tuyo (Hetzner, OVH, DigitalOcean…):

```bash
# En el servidor
git clone https://github.com/TU_USUARIO/importa-coche.git
cd importa-coche
npm install
npm run build
NEXT_PUBLIC_SITE_URL=https://www.tudominio.es npm start   # escucha en el puerto 3000
```

Para mantenerlo siempre encendido usa **PM2**:

```bash
npm install -g pm2
pm2 start npm --name importa-coche -- start
pm2 save && pm2 startup
```

Y pon **Nginx** delante como proxy con HTTPS (Let's Encrypt):

```nginx
server {
    server_name www.tudominio.es;
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo certbot --nginx -d www.tudominio.es   # certificado HTTPS gratuito
```

### Hosting compartido clásico (cPanel)

Solo sirve si tu proveedor ofrece "Node.js App" (CloudLinux). Si solo permite PHP/HTML
estático, este proyecto no funcionará completo; usa la Opción A, que es gratuita.

---

## 7. Formulario de contacto: activar el envío real

Ahora mismo el formulario valida y responde, pero no envía emails (no hay proveedor
configurado). Para activarlo, edita `app/api/contact/route.ts` e integra un servicio como
[Resend](https://resend.com) (gratis hasta 3.000 emails/mes):

```bash
npm install resend
```

```ts
import { Resend } from "resend";
const resend = new Resend(process.env.RESEND_API_KEY);
await resend.emails.send({
  from: "web@tudominio.es",
  to: "info@tudominio.es",
  subject: `Contacto web: ${body.subject ?? "sin asunto"}`,
  text: `De: ${name} <${email}>\n\n${message}`,
});
```

Añade `RESEND_API_KEY` como variable de entorno en tu hosting.

---

## 8. Seguridad y SEO (ya incluidos)

- Cabeceras de seguridad (HSTS, CSP, nosniff, X-Frame-Options, Referrer-Policy) en `next.config.mjs`.
- HTTPS: lo proporciona el hosting (Vercel/Netlify automático; VPS con certbot).
- `sitemap.xml` y `robots.txt` generados automáticamente.
- Metadatos SEO y Open Graph por página.
- El formulario de contacto no almacena datos personales (RGPD por diseño) e incluye honeypot anti-spam.

---

## 9. Problemas frecuentes

| Síntoma | Solución |
|---|---|
| Error `Cannot find module './NNN.js'` o página 500 en local | Para el servidor, borra la carpeta `.next` y ejecuta `npm run dev` de nuevo |
| El puerto 3000 está ocupado | `npx next dev -p 3001` (o el puerto que quieras) |
| El análisis del enlace de mobile.de falla | Es normal: el portal bloquea lecturas automatizadas. Pega el texto del anuncio en el campo alternativo |
| El mapa de rutas no carga | Los servicios públicos OSRM/Nominatim tienen límites de uso; espera unos segundos y reintenta |
| Cambios de impuestos anuales | Actualiza `FEES` y `iedmtRate` en `lib/importCalc.ts` |
