# Desplegar ImportaCoche en IONOS

## ¿Qué producto de IONOS tienes?

| Producto IONOS | ¿Funciona? |
|----------------|------------|
| **Hosting web básico** (solo PHP) | ❌ No sirve para Next.js |
| **VPS** o **Servidor cloud** | ✅ Recomendado |
| **Hosting con Node.js** | ✅ Si incluye Node 18+ |

Esta guía asume un **VPS Linux** (Ubuntu 22.04) con acceso **SSH**.

---

## Lo que necesitas antes

1. **Dominio** apuntando al IP del VPS (registro A en IONOS → `@` y `www`).
2. **Acceso SSH** al VPS (usuario + contraseña o clave).
3. Archivo **`.env`** en el servidor (copia de `.env.example` con valores reales):

```env
DATABASE_URL="file:./prisma/dev.db"
NEXT_PUBLIC_SITE_URL="https://tudominio.es"
AUTH_SECRET="genera-un-secreto-largo-aleatorio"
```

Generar secreto:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Paso 1 — Preparar el VPS (una sola vez)

Conéctate por SSH:

```bash
ssh root@TU_IP_DEL_VPS
```

Sube y ejecuta el script de instalación, o copia los comandos de `deploy/ionos/setup-server.sh`:

```bash
bash setup-server.sh
```

---

## Paso 2 — Subir el proyecto

**Opción A — Git (recomendada)**

En el VPS:
```bash
cd /var/www
git clone TU_REPOSITORIO importa-coche
cd importa-coche
cp .env.example .env
nano .env   # edita dominio y AUTH_SECRET
```

**Opción B — ZIP desde tu PC**

1. En tu PC, comprime la carpeta (sin `node_modules` ni `.next`).
2. Súbela con FileZilla/WinSCP a `/var/www/importa-coche`.
3. Crea `.env` en el servidor.

---

## Paso 3 — Desplegar

```bash
cd /var/www/importa-coche
chmod +x deploy/ionos/deploy.sh
bash deploy/ionos/deploy.sh
npm run db:seed   # solo la primera vez (usuario admin)
```

---

## Paso 4 — Nginx + HTTPS

```bash
cp deploy/ionos/nginx-importacoche.conf /etc/nginx/sites-available/importacoche
nano /etc/nginx/sites-available/importacoche   # cambia el dominio
ln -s /etc/nginx/sites-available/importacoche /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
certbot --nginx -d tudominio.es -d www.tudominio.es
```

---

## Paso 5 — Comprobar

- https://tudominio.es — portada
- https://tudominio.es/importar — calculadora
- https://tudominio.es/admin — panel (cambia la contraseña del admin)

---

## Actualizar tras cambios en el código

```bash
cd /var/www/importa-coche
git pull          # o sube archivos nuevos
bash deploy/ionos/deploy.sh
```

---

## Base de datos en producción

- **Empezar:** SQLite (`DATABASE_URL="file:./prisma/dev.db"`) en un solo servidor.
- **Más adelante:** PostgreSQL (IONOS DB o Neon). Cambia `provider` en `prisma/schema.prisma` a `postgresql` y migra.

---

## No puedo entrar en tu IONOS por ti

Necesitaría tus credenciales (no recomendable compartirlas). Si me dices:

1. Qué producto exacto contrataste (VPS S/M/L, hosting web…)
2. Tu dominio
3. Si tienes acceso SSH

…te guío paso a paso en cada pantalla de IONOS y en la terminal.
