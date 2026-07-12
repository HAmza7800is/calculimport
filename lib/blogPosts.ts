export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  readMinutes: number;
  tags: string[];
  content: string[];
  coverImage?: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "guia-completa-importar-coche-alemania",
    title: "Guía completa para importar un coche desde Alemania en 2026",
    description:
      "Todos los pasos, plazos y costes para traer un vehículo alemán a España: desde la compra en mobile.de hasta la matrícula definitiva.",
    date: "2026-05-18",
    readMinutes: 9,
    tags: ["Importación", "Alemania", "Guía"],
    coverImage: "/blog-guia-alemania.png",
    content: [
      "Alemania sigue siendo el mercado favorito de los españoles para importar vehículos: más oferta, mejor equipamiento y precios competitivos en segmentos premium. Pero el proceso tiene letra pequeña que conviene conocer antes de reservar el vuelo.",
      "## 1. La compra: contrato y documentación",
      "Pide siempre el Kaufvertrag (contrato de compraventa) y comprueba que el vendedor entrega la Zulassungsbescheinigung Teil I y Teil II (los dos permisos de circulación alemanes). Sin el Teil II no podrás matricular en España. Verifica también que el coche tiene el Certificado de Conformidad Europeo (CoC): te ahorrará la ficha técnica reducida.",
      "## 2. El viaje de vuelta: placas de exportación",
      "Para circular legalmente desde Alemania necesitas placas de exportación alemanas (Ausfuhrkennzeichen) con su seguro temporal, o un transporte en camión. Las placas de exportación cuestan entre 80 y 150 € e incluyen seguro de 15 a 30 días.",
      "## 3. Impuestos en España",
      "Si el coche es usado (más de 6 meses y 6.000 km), no pagas IVA en España. Pagarás el Impuesto de Matriculación (IEDMT) según las emisiones de CO₂: exento hasta 120 g/km, 4,75 % hasta 159, 9,75 % hasta 199 y 14,75 % a partir de 200 g/km. Si es nuevo a efectos fiscales, suma el 21 % de IVA mediante el modelo 309.",
      "## 4. ITV y matriculación",
      "Con la documentación alemana y el CoC, pide cita en tu ITV para la inspección de identificación. Después, liquida el IEDMT (modelo 576), paga la tasa de la DGT (99,77 €) y obtén la matrícula definitiva. Una gestoría especializada puede hacerlo todo por unos 250 €.",
      "## Conclusión",
      "Importar desde Alemania es rentable sobre todo en coches de más de 25.000 € con buen equipamiento. Usa nuestra calculadora para saber el coste exacto antes de comprar.",
    ],
  },
  {
    slug: "impuesto-matriculacion-tramos-co2",
    title: "Impuesto de matriculación: cómo funcionan los tramos de CO₂",
    description:
      "El IEDMT puede suponer hasta el 14,75 % del valor del coche. Te explicamos los tramos WLTP, las exenciones y cómo minimizarlo legalmente.",
    date: "2026-04-02",
    readMinutes: 6,
    tags: ["Impuestos", "Normativa"],
    content: [
      "El Impuesto Especial sobre Determinados Medios de Transporte (IEDMT), conocido como impuesto de matriculación, es el coste que más sorprende a quien importa un coche. Se calcula sobre el valor de mercado del vehículo y depende exclusivamente de las emisiones oficiales de CO₂.",
      "## Los tramos vigentes (WLTP)",
      "Desde 2021 los tramos se miden con el ciclo WLTP: hasta 120 g/km el tipo es del 0 % (exento); de 121 a 159 g/km, el 4,75 %; de 160 a 199 g/km, el 9,75 %; y desde 200 g/km, el 14,75 %. Los eléctricos puros están siempre exentos.",
      "## ¿Sobre qué base se aplica?",
      "Hacienda no usa necesariamente el precio que pagaste: aplica sus tablas oficiales de valoración (precio de venta de nuevo en España multiplicado por un porcentaje según antigüedad). Si declaras un precio inferior al de tablas, te pueden girar una liquidación complementaria.",
      "## Cómo reducirlo legalmente",
      "Elige versiones con emisiones por debajo de 120 g/km (muchos híbridos y diésel eficientes lo cumplen), valora vehículos con más antigüedad (la base imponible baja con los años según las tablas) y comprueba siempre el dato WLTP exacto en el CoC, no el del anuncio.",
      "## El modelo 576",
      "El impuesto se liquida telemáticamente con el modelo 576 de la AEAT antes de matricular. Necesitarás certificado digital o un gestor autorizado.",
    ],
  },
  {
    slug: "itv-vehiculo-importado-documentacion",
    title: "ITV de un vehículo importado: documentación y trucos para aprobar a la primera",
    description:
      "La inspección previa a la matriculación es distinta a una ITV periódica. Esto es todo lo que te van a pedir y los fallos más comunes.",
    date: "2026-03-11",
    readMinutes: 7,
    tags: ["ITV", "Trámites"],
    content: [
      "Antes de matricular un coche importado, debe pasar una ITV de identificación en la que se comprueba que el vehículo coincide con su documentación y cumple la normativa española.",
      "## Qué documentación llevar",
      "Certificado de Conformidad Europeo (CoC) o ficha técnica reducida, permisos de circulación del país de origen, contrato o factura de compra y tu DNI/NIE. Sin el CoC, un ingeniero deberá emitir una ficha técnica reducida (150-300 €).",
      "## Los fallos más comunes",
      "Faros con regulación para circular por la izquierda (en coches del Reino Unido), neumáticos con índices de carga no homologados, lunas tintadas sin certificado y matrículas de tamaño no europeo. Revisa estos puntos antes de pedir cita.",
      "## Cita previa",
      "Cada comunidad autónoma tiene su propio sistema de cita. En nuestra sección de ITV tienes el enlace oficial de reserva de cada operador autonómico, junto con un listado de estaciones.",
      "## Después de la ITV",
      "Con la ficha técnica española sellada, ya puedes liquidar el impuesto de matriculación y pedir la matrícula definitiva en la DGT. El plazo total suele ser de 5 a 10 días hábiles.",
    ],
  },
  {
    slug: "matriculas-temporales-placas-verdes",
    title: "Matrículas temporales (placas verdes): cuándo las necesitas y cómo pedirlas",
    description:
      "Las placas verdes permiten circular con un coche aún sin matricular en España. Requisitos, coste y duración del permiso temporal.",
    date: "2026-02-05",
    readMinutes: 5,
    tags: ["Trámites", "DGT"],
    content: [
      "Si traes el coche conduciendo y las placas de exportación caducan, o si compras un vehículo ya en España pendiente de matricular, necesitarás un permiso temporal de circulación: las conocidas placas verdes.",
      "## Qué son",
      "Es un permiso que concede la DGT a particulares para circular durante 60 días con un vehículo no matriculado en España. Las placas son verdes con caracteres blancos y van acompañadas de su propio permiso provisional.",
      "## Requisitos",
      "Solicitud en la Jefatura de Tráfico (o telemática con certificado digital), tasa 1.4 de 20,61 €, seguro temporal del vehículo, justificante de compra y, si el vehículo viene de fuera, la documentación de origen. La ITV no es necesaria para obtenerlas, pero sí para matricular después.",
      "## Consejo práctico",
      "Pide las placas verdes solo si de verdad vas a mover el coche antes de matricular: si el vehículo va a estar parado en tu garaje, puedes matricular directamente y ahorrarte el trámite y el seguro temporal.",
    ],
  },
  {
    slug: "ruta-recogida-coche-consejos",
    title: "Ir a buscar tu coche a Europa: cómo planificar la ruta y cuánto cuesta el viaje",
    description:
      "Vuelo de ida, vuelta por carretera: peajes, combustible, descansos y seguro. Calculamos cuánto cuesta realmente el viaje de recogida.",
    date: "2026-01-15",
    readMinutes: 6,
    tags: ["Rutas", "Consejos"],
    content: [
      "Traer el coche conduciendo es la opción favorita: conoces el vehículo desde el primer kilómetro y suele ser más barato que un transporte en camión (400-900 € desde Alemania).",
      "## El plan típico",
      "Vuelo low-cost a la ciudad del vendedor (30-120 €), revisión y firma del contrato, montaje de placas de exportación y vuelta por carretera en 1-2 días. De Múnich a Madrid son unos 1.900 km: con un consumo de 6,5 l/100 km y la gasolina a 1,65 €/l, hablamos de unos 205 € de combustible.",
      "## Peajes",
      "Alemania no tiene peajes para turismos. Francia es el grueso del coste: cruzar de frontera a frontera por autopista cuesta entre 60 y 90 €. En España, depende de tu destino. Nuestra calculadora de rutas estima el coste por país.",
      "## Descansos y seguro",
      "Planifica paradas cada 2 horas y máximo 9-10 horas de conducción al día. Asegúrate de que el seguro de las placas de exportación cubre todos los países de tránsito (Francia siempre incluida, pero compruébalo).",
      "## ¿Y si el coche falla por el camino?",
      "Contrata las placas de exportación con seguro que incluya asistencia en carretera, o añade una cobertura puntual. Una grúa internacional puede costar más de 1.500 €.",
    ],
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
