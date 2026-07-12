/** PM2 — mantener Next.js en marcha en el VPS */
module.exports = {
  apps: [
    {
      name: "importa-coche",
      cwd: "/var/www/importa-coche/.next/standalone",
      script: "server.js",
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        HOSTNAME: "127.0.0.1",
      },
    },
  ],
};
