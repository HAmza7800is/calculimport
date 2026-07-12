#!/bin/bash
# Ejecutar en el VPS dentro de /var/www/importa-coche tras subir el código.
set -euo pipefail

APP_DIR="/var/www/importa-coche"
cd "$APP_DIR"

echo "==> Dependencias"
npm ci

echo "==> Prisma"
npx prisma generate
npx prisma db push

echo "==> Build Next.js (standalone)"
npm run build

echo "==> Copiar assets al bundle standalone"
cp -r public .next/standalone/public
cp -r .next/static .next/standalone/.next/static
mkdir -p .next/standalone/prisma
cp -r prisma/schema.prisma .next/standalone/prisma/
cp -f prisma/dev.db .next/standalone/prisma/dev.db 2>/dev/null || true
cp -f .env .next/standalone/.env

echo "==> Reiniciar PM2"
pm2 startOrReload deploy/ionos/ecosystem.config.cjs
pm2 save

echo "==> Despliegue completado. Comprueba: curl -I http://127.0.0.1:3000"
