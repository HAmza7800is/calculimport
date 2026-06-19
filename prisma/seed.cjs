/**
 * Semilla de la base de datos.
 * Se ejecuta con: npm run db:seed
 *
 * Crea:
 *  - Usuario administrador (admin@importacoche.es / admin1234) — CAMBIA LA
 *    CONTRASEÑA EN PRODUCCIÓN desde el panel de administración.
 *  - Tiempos de espera ITV iniciales por ciudad.
 *  - Datos de mercado por ciudad (población e índice de demanda).
 *  - Configuración global por defecto.
 */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

// Tiempos de espera iniciales (editables desde /admin).
const WAIT_TIMES = [
  { city: "Madrid", region: "Comunidad de Madrid", waitDays: 41, saturation: "ALTA" },
  { city: "Barcelona", region: "Cataluña", waitDays: 27, saturation: "ALTA" },
  { city: "Valencia", region: "Comunidad Valenciana", waitDays: 12, saturation: "MEDIA" },
  { city: "Sevilla", region: "Andalucía", waitDays: 18, saturation: "MEDIA" },
  { city: "Málaga", region: "Andalucía", waitDays: 22, saturation: "ALTA" },
  { city: "Zaragoza", region: "Aragón", waitDays: 9, saturation: "BAJA" },
  { city: "Bilbao", region: "País Vasco", waitDays: 15, saturation: "MEDIA" },
  { city: "Gijón", region: "Asturias", waitDays: 7, saturation: "BAJA" },
  { city: "Oviedo", region: "Asturias", waitDays: 8, saturation: "BAJA" },
  { city: "Murcia", region: "Región de Murcia", waitDays: 14, saturation: "MEDIA" },
  { city: "Alicante", region: "Comunidad Valenciana", waitDays: 16, saturation: "MEDIA" },
  { city: "Vigo", region: "Galicia", waitDays: 11, saturation: "MEDIA" },
  { city: "A Coruña", region: "Galicia", waitDays: 10, saturation: "BAJA" },
  { city: "Granada", region: "Andalucía", waitDays: 13, saturation: "MEDIA" },
  { city: "Valladolid", region: "Castilla y León", waitDays: 8, saturation: "BAJA" },
  { city: "Pamplona", region: "Navarra", waitDays: 6, saturation: "BAJA" },
  { city: "Palma", region: "Islas Baleares", waitDays: 25, saturation: "ALTA" },
  { city: "Las Palmas", region: "Canarias", waitDays: 19, saturation: "MEDIA" },
];

// Población (INE, aprox.) e índice de demanda relativa de vehículos (0-100).
const CITY_MARKETS = [
  { city: "Madrid", province: "Madrid", population: 3332035, demandIndex: 95 },
  { city: "Barcelona", province: "Barcelona", population: 1660314, demandIndex: 90 },
  { city: "Valencia", province: "Valencia", population: 807693, demandIndex: 76 },
  { city: "Sevilla", province: "Sevilla", population: 681998, demandIndex: 70 },
  { city: "Zaragoza", province: "Zaragoza", population: 681877, demandIndex: 62 },
  { city: "Málaga", province: "Málaga", population: 586384, demandIndex: 72 },
  { city: "Murcia", province: "Murcia", population: 469177, demandIndex: 58 },
  { city: "Palma", province: "Islas Baleares", population: 423350, demandIndex: 66 },
  { city: "Las Palmas", province: "Las Palmas", population: 378675, demandIndex: 55 },
  { city: "Bilbao", province: "Bizkaia", population: 346843, demandIndex: 64 },
  { city: "Alicante", province: "Alicante", population: 338577, demandIndex: 60 },
  { city: "Córdoba", province: "Córdoba", population: 322071, demandIndex: 48 },
  { city: "Valladolid", province: "Valladolid", population: 297775, demandIndex: 50 },
  { city: "Vigo", province: "Pontevedra", population: 293642, demandIndex: 52 },
  { city: "Gijón", province: "Asturias", population: 268896, demandIndex: 46 },
  { city: "A Coruña", province: "A Coruña", population: 245468, demandIndex: 48 },
  { city: "Granada", province: "Granada", population: 230595, demandIndex: 50 },
  { city: "Oviedo", province: "Asturias", population: 217552, demandIndex: 44 },
  { city: "Pamplona", province: "Navarra", population: 203418, demandIndex: 46 },
  { city: "Castellón", province: "Castellón", population: 171728, demandIndex: 40 },
  { city: "Benicarló", province: "Castellón", population: 27640, demandIndex: 23 },
  { city: "Teruel", province: "Teruel", population: 35994, demandIndex: 18 },
  { city: "Soria", province: "Soria", population: 39695, demandIndex: 17 },
];

const SETTINGS = [
  { key: "site.name", value: "ImportaCoche" },
  { key: "site.tagline", value: "Calculadora de importación, rentabilidad y cita ITV para vehículos en España." },
  { key: "hero.title", value: "Importa tu coche a España sin sorpresas" },
  { key: "hero.subtitle", value: "Calcula impuestos, analiza rentabilidad, planifica la ruta y gestiona tu cita ITV." },
  { key: "site.contactEmail", value: "info@importacoche.es" },
  { key: "calc.agencyFee", value: "250" },
  { key: "calc.fuelPriceDefault", value: "1.65" },
  { key: "market.sellMarginNote", value: "Precios medios estimados; conecta fuentes reales en lib/priceSources/" },
];

async function main() {
  // --- Usuario administrador ---
  const passwordHash = await bcrypt.hash("admin1234", 10);
  await prisma.user.upsert({
    where: { email: "admin@importacoche.es" },
    update: {},
    create: {
      email: "admin@importacoche.es",
      passwordHash,
      name: "Administrador",
      role: "ADMIN",
    },
  });
  console.log("✔ Usuario admin: admin@importacoche.es / admin1234 (cámbiala en producción)");

  // --- Tiempos de espera ITV ---
  for (const w of WAIT_TIMES) {
    await prisma.cityWaitTime.upsert({
      where: { city: w.city },
      update: { waitDays: w.waitDays, saturation: w.saturation, region: w.region },
      create: { ...w, source: "manual" },
    });
  }
  console.log(`✔ ${WAIT_TIMES.length} ciudades con tiempos de espera ITV`);

  // --- Mercado por ciudad ---
  for (const m of CITY_MARKETS) {
    await prisma.cityMarket.upsert({
      where: { city: m.city },
      update: { population: m.population, demandIndex: m.demandIndex, province: m.province },
      create: m,
    });
  }
  console.log(`✔ ${CITY_MARKETS.length} ciudades con datos de mercado`);

  // --- Configuración global ---
  for (const s of SETTINGS) {
    await prisma.setting.upsert({ where: { key: s.key }, update: {}, create: s });
  }
  console.log(`✔ ${SETTINGS.length} ajustes globales`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
