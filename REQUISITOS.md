# Checklist de requisitos — ImportaCoche

Mapa de cada requisito del proyecto y dónde está implementado.

## Requisitos generales

| Requisito | Estado | Ubicación |
|---|---|---|
| Documentación completa | ✅ | `DOCUMENTACION.md`, `README.md`, `INSTALL.md` |
| README instalación/despliegue | ✅ | `README.md` |
| Código comentado | ✅ | `lib/*`, `app/api/*`, `components/*` (cabeceras y lógica de negocio) |
| Estructura profesional | ✅ | App Router, `lib/` separado de UI, Prisma |
| Colores/textos/config editables | ✅ | `tailwind.config.ts`, `lib/config.ts`, panel `/admin` → Contenido web |
| Exportable y ejecutable en local | ✅ | `INSTALL.md`, `.env.example`, `npm run setup` |

## Sistema de usuarios

| Función | Estado | Ruta / API |
|---|---|---|
| Registro | ✅ | `POST /api/auth/register`, `/cuenta` |
| Login | ✅ | `POST /api/auth/login` |
| Recuperación contraseña | ✅ | `/cuenta/recuperar`, `/api/auth/forgot`, `/api/auth/reset` |
| Logout | ✅ | `POST /api/auth/logout` |
| Perfil | ✅ | `/perfil`, `PUT /api/user/profile` |
| Guardar cálculos | ✅ | `POST /api/saved/calculations` |
| Guardar vehículos | ✅ | `POST /api/saved/vehicles` |
| Guardar rutas | ✅ | `POST /api/saved/routes` |
| Favoritos | ✅ | `POST /api/saved/favorites` |
| Historial búsquedas | ✅ | `POST /api/saved/searches` (+ auto en `/api/extract`) |
| Historial citas | ✅ | `POST /api/saved/appointments` |

## Citas y tiempos de espera ITV

| Función | Estado | Ubicación |
|---|---|---|
| Espera media por ciudad | ✅ | `ItvFinder.tsx`, `GET /api/itv/wait` |
| Días hasta cita | ✅ | Badge `· X d` en cada estación |
| Nivel saturación | ✅ | Colores BAJA/MEDIA/ALTA |
| Actualización externa | ✅ | `POST /api/admin/wait-times` con `{ items: [...] }` |

## Analizador de rentabilidad

| Función | Estado | Ubicación |
|---|---|---|
| Precio compra, transporte, impuestos… | ✅ | `/rentabilidad`, `lib/profitSummary.ts` |
| Precio final importación | ✅ | Panel resumen + desglose |
| Precio medio venta España | ✅ | Media de plataformas |
| Precio por plataforma | ✅ | Wallapop, Milanuncios, coches.net, AutoScout24, etc. |
| Beneficio y margen % | ✅ | Panel verde/rojo |

## Fuentes de precios (arquitectura modular)

| Plataforma | Estado | Archivo |
|---|---|---|
| Estimación base | ✅ Activa | `lib/priceSources/estimator.ts` |
| coches.net | ✅ Estimación | `lib/priceSources/index.ts` |
| AutoScout24 | ✅ Estimación | idem |
| Wallapop | ✅ Estimación | idem |
| Milanuncios | ✅ Estimación | idem |
| Facebook Marketplace | ✅ Estimación | idem |
| API real futura | ✅ Preparado | Implementar `PriceSource` + registrar en `index.ts` |

## Probabilidad de venta

| Función | Estado | Ubicación |
|---|---|---|
| Por provincia/ciudad/población | ✅ | `lib/saleProbability.ts`, `/mercado` |
| Demanda histórica (índice) | ✅ | Tabla `CityMarket`, editable en `/admin` |
| Tipo vehículo y precio | ✅ | Selectores en `/mercado` y `/rentabilidad` |
| Visualización | ✅ | Barras de progreso + % + motivos |

## Detector de enlaces

| Función | Estado | Ubicación |
|---|---|---|
| Múltiples portales EU | ✅ | `lib/adParser.ts` → `SUPPORTED_PORTALS` |
| JSON-LD + regex | ✅ | `extractFromJsonLd`, `extractVehicleFromText` |
| Marca, modelo, año, km, potencia, precio, fuel, cambio, equipamiento | ✅ | `ExtractedVehicle` |

## Administración

| Función | Estado | Ubicación |
|---|---|---|
| Usuarios | ✅ | `/admin` → Usuarios |
| Ciudades / esperas ITV | ✅ | `/admin` → Esperas ITV |
| Estadísticas | ✅ | `/admin` → Estadísticas |
| Contenido web | ✅ | `/admin` → Contenido web |
| Configuración global | ✅ | `/admin` → Configuración |

## Entrega

| Ítem | Estado |
|---|---|
| Revisión y build sin errores | ✅ 38 rutas |
| Documentación | ✅ |
| Listo para VS Code | ✅ `.vscode/`, sin dependencia Cursor |
| Despliegue Vercel/VPS | ✅ `DOCUMENTACION.md` §10 |
| ZIP exportable | ✅ Escritorio `importa-coche.zip` (regenerar con `npm run export` si se añade script) |
