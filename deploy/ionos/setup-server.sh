#!/bin/bash
# Ejecutar UNA VEZ en el VPS IONOS (Ubuntu 22.04) como root o con sudo.
set -euo pipefail

echo "==> Instalando Node.js 20, nginx, PM2, certbot..."
apt-get update
apt-get install -y curl nginx certbot python3-certbot-nginx
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs
npm install -g pm2

echo "==> Carpeta de la app"
mkdir -p /var/www/importa-coche
chown -R "$SUDO_USER:$SUDO_USER" /var/www/importa-coche 2>/dev/null || true

echo "==> Listo. Sube el proyecto a /var/www/importa-coche y ejecuta deploy.sh"
