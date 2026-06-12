export interface ItvOperator {
  region: string;
  operator: string;
  bookingUrl: string;
  phone?: string;
  notes?: string;
  stations: string[];
}

/**
 * No existe una API pública oficial unificada de citas ITV en España: cada
 * comunidad autónoma concesiona el servicio a operadores distintos con su
 * propio sistema de reserva. Este directorio enlaza directamente con el
 * sistema oficial de cita previa de cada operador.
 */
export const ITV_DIRECTORY: ItvOperator[] = [
  {
    region: "Andalucía",
    operator: "VEIASA (Junta de Andalucía)",
    bookingUrl: "https://www.itvcita.com/",
    phone: "959 999 999",
    notes: "Red pública única en toda Andalucía.",
    stations: ["Sevilla", "Málaga", "Granada", "Córdoba", "Cádiz", "Huelva", "Jaén", "Almería"],
  },
  {
    region: "Aragón",
    operator: "ITV Aragón (varios operadores)",
    bookingUrl: "https://www.aragon.es/-/inspeccion-tecnica-de-vehiculos-itv-",
    stations: ["Zaragoza", "Huesca", "Teruel"],
  },
  {
    region: "Asturias",
    operator: "ITVASA (Principado de Asturias)",
    bookingUrl: "https://www.itvasa.es/",
    phone: "985 12 91 12",
    stations: ["Gijón", "Oviedo", "Avilés", "Mieres", "Llanes"],
  },
  {
    region: "Islas Baleares",
    operator: "Red concesionada (Consells insulares)",
    bookingUrl: "https://citaitv.caib.es/",
    stations: ["Palma", "Inca", "Manacor", "Ibiza", "Mahón"],
  },
  {
    region: "Canarias",
    operator: "Applus+ / ITV Canarias",
    bookingUrl: "https://www.itvcanarias.es/",
    stations: ["Las Palmas", "Santa Cruz de Tenerife", "Arrecife", "Puerto del Rosario"],
  },
  {
    region: "Cantabria",
    operator: "ITV Cantabria",
    bookingUrl: "https://www.itvcantabria.es/",
    stations: ["Santander", "Torrelavega", "Castro Urdiales"],
  },
  {
    region: "Castilla-La Mancha",
    operator: "Red concesionada (varios operadores)",
    bookingUrl: "https://www.castillalamancha.es/tema/industria-energ%C3%ADa-y-miner%C3%ADa/itv",
    stations: ["Toledo", "Albacete", "Ciudad Real", "Cuenca", "Guadalajara"],
  },
  {
    region: "Castilla y León",
    operator: "Red concesionada (Itevelesa, TÜV…)",
    bookingUrl: "https://www.itevelesa.com/cita-previa-itv/",
    stations: ["Valladolid", "Burgos", "León", "Salamanca", "Zamora", "Segovia", "Ávila", "Soria", "Palencia"],
  },
  {
    region: "Cataluña",
    operator: "Applus+ Iteuve / TÜV Rheinland",
    bookingUrl: "https://www.itv.cat/",
    stations: ["Barcelona", "Girona", "Lleida", "Tarragona"],
  },
  {
    region: "Comunidad Valenciana",
    operator: "SITVAL / Red concesionada",
    bookingUrl: "https://www.sitval.com/",
    stations: ["Valencia", "Alicante", "Castellón", "Elche", "Gandía"],
  },
  {
    region: "Extremadura",
    operator: "ITV Extremadura (Junta)",
    bookingUrl: "https://citaitv.juntaex.es/",
    stations: ["Badajoz", "Cáceres", "Mérida", "Plasencia"],
  },
  {
    region: "Galicia",
    operator: "Applus+ ITV Galicia (SyC)",
    bookingUrl: "https://www.sycitv.com/",
    stations: ["A Coruña", "Vigo", "Santiago", "Lugo", "Ourense", "Pontevedra"],
  },
  {
    region: "Comunidad de Madrid",
    operator: "Red liberalizada (TÜV SÜD, Itevelesa, Applus+…)",
    bookingUrl: "https://www.comunidad.madrid/servicios/consumo/inspeccion-tecnica-vehiculos",
    notes: "Mercado libre: compara precios entre estaciones.",
    stations: ["Madrid", "Getafe", "Alcalá de Henares", "Alcorcón", "Leganés", "Móstoles", "Las Rozas"],
  },
  {
    region: "Región de Murcia",
    operator: "Red concesionada",
    bookingUrl: "https://citaprevia-itv.carm.es/",
    stations: ["Murcia", "Cartagena", "Lorca", "Molina de Segura"],
  },
  {
    region: "Navarra",
    operator: "ITV Navarra (TÜV Rheinland)",
    bookingUrl: "https://www.itvnavarra.com/",
    stations: ["Pamplona", "Tudela", "Estella"],
  },
  {
    region: "País Vasco",
    operator: "Red concesionada (Itevelesa, TÜV…)",
    bookingUrl: "https://www.euskadi.eus/inspeccion-tecnica-de-vehiculos-itv/web01-a2indust/es/",
    stations: ["Bilbao", "Vitoria-Gasteiz", "San Sebastián", "Barakaldo"],
  },
  {
    region: "La Rioja",
    operator: "ITV La Rioja",
    bookingUrl: "https://www.larioja.org/industria-energia/es/itv",
    stations: ["Logroño", "Calahorra"],
  },
];

export const IMPORT_ITV_CHECKLIST = [
  "Ficha técnica del vehículo o Certificado de Conformidad Europeo (CoC)",
  "Documentación del país de origen (Zulassungsbescheinigung Teil I y II en Alemania)",
  "Contrato o factura de compraventa",
  "DNI/NIE del titular",
  "Justificante de pago de la tasa ITV",
  "Si no hay CoC: ficha técnica reducida emitida por un ingeniero",
];
