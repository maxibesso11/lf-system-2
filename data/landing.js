// Contenido del sitio público (portada, páginas de productores, transportistas, nosotros, sucursales y contacto).
// Para cambiar textos, teléfonos o cifras, editá este archivo: las vistas
// en views/landing/ y los datos estructurados de SEO salen de acá.
// Fuente: Presentación institucional 2026.

export const empresa = {
    nombre: "Transportadora La Fortaleza",
    razonSocial: "Transportadora La Fortaleza S.A.S.",
    lema: "Soluciones integrales en transporte de carga con puntualidad, seguridad y atención personalizada.",
    contacto: {
        nombre: "Maximiliano",
        rol: "Operador logístico",
        telefono: "+54 9 3544 58-9105",
        telefonoE164: "+5493544589105",
        whatsapp: "5493544589105",
        email: "maximiliano.lafortaleza@gmail.com",
    },
    transportistasActivos: "+1.500",
    provincias: [
        "Santa Fe", "Buenos Aires", "Córdoba", "San Luis", "La Pampa",
        "Chaco", "Santiago del Estero", "Corrientes", "Entre Ríos", "Formosa",
    ],
};

// "Nuestro 2026 en números"
export const numeros = {
    periodo: "enero a octubre de 2026",
    fuente: "Movimientos de Transportadora La Fortaleza S.A.S. y Transporte Cádiz S.A.S., enero a octubre de 2026.",
    principales: [
        { valor: "13.084", texto: "viajes realizados" },
        { valor: "377.719", texto: "toneladas transportadas" },
        { valor: "1.588", texto: "transportistas trabajaron con nosotros" },
        { valor: "4,65 M", texto: "kilómetros recorridos" },
    ],
    clientes: 135,
    tiposDeCarga: "+20",
    // 13.084 viajes en 10 meses (octubre parcial): más de 1.300 por mes
    viajesPorMes: "+1.300",
    // Viajes por grano. "Otros" incluye trigo, cebada, sorgo, fertilizantes y otros.
    granos: [
        { nombre: "Maíz", viajes: 5284 },
        { nombre: "Arroz", viajes: 3545 },
        { nombre: "Soja", viajes: 2147 },
        { nombre: "Maní", viajes: 861 },
        { nombre: "Girasol", viajes: 659 },
        { nombre: "Otros", viajes: 588 },
    ],
    // Toneladas por mes (octubre: datos hasta el 23/10/2026)
    meses: [
        { mes: "Ene", nombre: "Enero", t: 21629 },
        { mes: "Feb", nombre: "Febrero", t: 38018 },
        { mes: "Mar", nombre: "Marzo", t: 47080 },
        { mes: "Abr", nombre: "Abril", t: 29023 },
        { mes: "May", nombre: "Mayo", t: 51663 },
        { mes: "Jun", nombre: "Junio", t: 28550 },
        { mes: "Jul", nombre: "Julio", t: 55630 },
        { mes: "Ago", nombre: "Agosto", t: 46852 },
        { mes: "Sep", nombre: "Septiembre", t: 34138 },
        { mes: "Oct", nombre: "Octubre (hasta el 23)", t: 25136 },
    ],
    mejorMes: { nombre: "Julio", viajes: "1.884", toneladas: "55.630" },
};

export const servicios = [
    {
        icono: "granel",
        titulo: "Cargas a granel y paletizadas",
        texto: "Cereales, oleaginosas, fertilizantes, productos agropecuarios y sus derivados, de origen a destino.",
    },
    {
        icono: "camion",
        titulo: "Equipos especializados",
        texto: "Bateas, semirremolques cerealeros, tolvas y chasis con acoplado según el tipo de carga.",
    },
    {
        icono: "gps",
        titulo: "GPS y monitoreo satelital",
        texto: "Flota equipada con GPS y seguimiento en tiempo real, las 24 horas, en cada entrega.",
    },
    {
        icono: "reloj",
        titulo: "Disponibilidad inmediata",
        texto: "Unidades para campañas, cargas programadas y emergencias de último momento.",
    },
    {
        icono: "planificacion",
        titulo: "Planificación conjunta",
        texto: "Atención personalizada: armamos la logística con vos según el volumen de cada operación.",
    },
    {
        icono: "escudo",
        titulo: "Compromiso con la seguridad",
        texto: "Fertilizantes y productos sensibles llegan en óptimas condiciones, minimizando riesgos.",
    },
];

export const cargas = [
    "Maíz", "Soja", "Arroz", "Trigo", "Girasol", "Maní", "Cebada", "Sorgo",
    "Fertilizantes", "Subproductos y derivados",
];

export const ventajas = [
    { titulo: "Puntualidad y confiabilidad", texto: "en cada operación." },
    { titulo: "Servicios a la medida del volumen", texto: "de cada operación, al mejor precio del mercado." },
    { titulo: "Seguridad y seguimiento 24/7", texto: "en cada una de nuestras entregas." },
    { titulo: "Atención directa", texto: "y soluciones logísticas a medida para cada cliente." },
    { titulo: "Alta disponibilidad de transportistas", texto: "para soluciones inmediatas." },
    { titulo: "Parador de Camiones propio", texto: "para el descanso de nuestros choferes." },
];

export const parador = {
    ciudad: "Huinca Renancó",
    provincia: "Córdoba",
    apertura: "marzo de 2026",
    comodidades: ["Playa de descanso", "Duchas y baños", "Cocina y comedor", "WiFi"],
};

// Sin porcentajes: la participación de cada cliente no se publica.
export const clientes = [
    "Pilagá S.A.",
    "MSU S.A.",
    "Adeco Agropecuaria S.A.",
    "Cerros Servicios Agrícolas S.A.",
    "ERSA",
    "Siembras TC-SMG S.R.L.",
    "Asociación de Cooperativas Argentinas Coop. Ltda.",
    "Adblick Granos",
    "Aceitera General Deheza S.A.",
    "Cargill S.A.C.I.",
    "Lartirigoyen y Cía. S.A.",
];

// mapa: posición del pin sobre public/landing/img/mapa-argentina.* en %
// (proyección equirectangular: x = (lon + 73.58) / 19.94, y = (-21.78 - lat) / 33.27)
export const sucursales = [
    {
        slug: "villa-huidobro",
        ciudad: "Villa Huidobro",
        provincia: "Córdoba",
        region: "Sur de Córdoba",
        geo: { lat: -34.8386, lng: -64.5869 },
        mapa: { x: 45.1, y: 39.3, etiqueta: "izquierda" },
        zona: "el sur de Córdoba, norte de La Pampa, San Luis y oeste de Buenos Aires",
        cultivos: ["Maíz", "Soja", "Girasol", "Maní"],
        resumen: "Base en el límite con La Pampa para mover la cosecha gruesa del sur cordobés.",
        descripcion: [
            "Desde Villa Huidobro coordinamos camiones para la cosecha de maíz, soja, girasol y maní del sur de Córdoba y del norte de La Pampa.",
            "Conectamos campos y acopios de la zona con plantas industriales y puertos, con unidades disponibles durante toda la campaña.",
        ],
    },
    {
        slug: "huinca-renanco",
        ciudad: "Huinca Renancó",
        provincia: "Córdoba",
        region: "Sur de Córdoba",
        geo: { lat: -34.8406, lng: -64.3736 },
        mapa: { x: 46.2, y: 39.3, etiqueta: "derecha" },
        zona: "el departamento General Roca, sur de Córdoba, La Pampa y San Luis",
        cultivos: ["Maíz", "Soja", "Girasol", "Maní"],
        resumen: "Sucursal y Parador de Camiones propio, inaugurado en marzo de 2026.",
        destacado: "Parador de Camiones",
        descripcion: [
            "Nuestra sucursal de Huinca Renancó atiende a productores, acopios y cooperativas del departamento General Roca y de las provincias vecinas, con viajes de granos a puerto y a industria y transporte de fertilizantes a granel.",
            "Acá funciona nuestro Parador de Camiones, abierto en marzo de 2026: un espacio seguro y confortable con playa de descanso, duchas y baños, cocina y comedor y WiFi para los transportistas.",
        ],
    },
    {
        slug: "corrientes",
        ciudad: "Corrientes Capital",
        provincia: "Corrientes",
        region: "Litoral (NEA)",
        geo: { lat: -27.4692, lng: -58.8306 },
        mapa: { x: 74.0, y: 17.1, etiqueta: "abajo" },
        direccion: "Oficina en la estación Shell Virgen de Itatí",
        zona: "Corrientes, Chaco, Formosa y Entre Ríos",
        cultivos: ["Arroz", "Soja", "Maíz"],
        resumen: "Oficina para la cosecha de arroz del Litoral, de diciembre a marzo.",
        descripcion: [
            "Desde nuestra oficina en Corrientes Capital, en la estación Shell Virgen de Itatí, coordinamos la cosecha de arroz con cáscara en Corrientes, Formosa, Chaco y Entre Ríos.",
            "El arroz es nuestro segundo grano en viajes: en 2026 llevamos más de 3.500 viajes. Trabajamos con chasis y acoplado, bateas y tolvas, con adelanto de gasoil y efectivo para los transportistas.",
        ],
    },
    {
        slug: "quimili",
        ciudad: "Quimilí",
        provincia: "Santiago del Estero",
        region: "Norte productivo (NOA)",
        geo: { lat: -27.6333, lng: -62.4167 },
        mapa: { x: 56.0, y: 17.6, etiqueta: "izquierda" },
        zona: "Quimilí, Campo Gallo, Otumpa y el norte productivo",
        cultivos: ["Maíz", "Soja"],
        resumen: "Nueva sucursal 2026: maíz y soja del norte hacia los puertos del Gran Rosario.",
        destacado: "Nueva en 2026",
        descripcion: [
            "Con la sucursal de Quimilí, abierta en 2026, llegamos de forma directa a una de las principales zonas productoras de maíz y soja del norte argentino.",
            "Coordinamos cargas de Quimilí, Campo Gallo y Otumpa hacia los puertos del Gran Rosario, y es nuestro punto estratégico para crecer hacia Tucumán, Salta y Jujuy.",
        ],
    },
];

// "para": en qué páginas (productores / transportistas) se muestra además de Preguntas frecuentes
export const faq = [
    {
        para: ["productor", "transportista"],
        pregunta: "¿En qué zonas trabaja Transportadora La Fortaleza?",
        respuesta: "Operamos en Santa Fe, Buenos Aires, Córdoba, San Luis, La Pampa, Chaco, Santiago del Estero, Corrientes, Entre Ríos y Formosa, con sucursales en Villa Huidobro, Huinca Renancó, Corrientes Capital y Quimilí.",
    },
    {
        para: ["productor"],
        pregunta: "¿Qué tipo de cargas transportan?",
        respuesta: "Más de 20 tipos de carga: maíz, arroz, soja, maní, girasol, trigo, cebada, sorgo, fertilizantes, productos agropecuarios y sus derivados.",
    },
    {
        para: ["productor", "transportista"],
        pregunta: "¿Con qué equipos trabajan?",
        respuesta: "Chasis con acoplado, semirremolques cerealeros, bateas y tolvas. Asignamos la unidad según el tipo de carga, el volumen y el destino.",
    },
    {
        para: ["productor"],
        pregunta: "¿Cómo pido una cotización de flete?",
        respuesta: "Completá el formulario de contacto o escribinos por WhatsApp con origen, destino, tipo de carga y toneladas. Te respondemos con disponibilidad y tarifa.",
    },
    {
        para: ["transportista"],
        pregunta: "Soy transportista, ¿cómo me sumo?",
        respuesta: "Escribinos por WhatsApp o dejanos tus datos y tu tipo de unidad en el formulario. Todos los viajes que ofrecemos llevan adelanto de gasoil y efectivo.",
    },
    {
        para: ["transportista"],
        pregunta: "Tengo una empresa de transporte con varios camiones, ¿puedo trabajar con ustedes?",
        respuesta: "Sí. Trabajamos con camioneros independientes y con empresas de transporte con flota propia. Escribinos con la cantidad y el tipo de unidades y tu zona, y un operador te ofrece cargas en tu recorrido, con adelanto de gasoil y efectivo en todos los viajes.",
    },
    {
        para: ["transportista"],
        pregunta: "¿Dónde está el Parador de Camiones?",
        respuesta: "En Huinca Renancó (Córdoba). Lo abrimos en marzo de 2026 para nuestros transportistas: playa de descanso, duchas y baños, cocina y comedor y WiFi.",
    },
    {
        para: ["productor"],
        pregunta: "¿Puedo seguir mi carga durante el viaje?",
        respuesta: "Sí. La flota cuenta con GPS y monitoreo satelital en tiempo real, con seguimiento 24/7 de cada entrega.",
    },
];

export const getSucursal = (slug) => sucursales.find((s) => s.slug === slug);

export const whatsappLink = (texto) =>
    `https://wa.me/${empresa.contacto.whatsapp}?text=${encodeURIComponent(texto)}`;

// ---------- Acompañamiento al productor ----------
export const productor = {
    beneficios: [
        { icono: "planificacion", titulo: "Planificamos tu cosecha", texto: "Armamos con vos la logística antes de la campaña: cupos de camiones, fechas de carga y destinos." },
        { icono: "camion", titulo: "Camiones cuando los necesitás", texto: "Más de 1.500 transportistas para los picos de cosecha, cargas programadas y emergencias de último momento." },
        { icono: "gps", titulo: "Seguimiento 24/7", texto: "GPS y monitoreo satelital en tiempo real de cada viaje, desde el campo hasta el destino." },
        { icono: "granel", titulo: "El equipo justo para tu grano", texto: "Bateas, tolvas, semirremolques cerealeros y chasis con acoplado según la carga y el destino." },
        { icono: "tarifa", titulo: "Tarifas a la medida del volumen", texto: "Cotización por tonelada, adaptada a cada operación y al mejor precio del mercado." },
        { icono: "auricular", titulo: "Un operador que te responde", texto: "Atención directa y personalizada de punta a punta, sin intermediarios." },
    ],
    pasos: [
        { titulo: "Contanos qué necesitás", texto: "Origen, destino, grano y toneladas. Por WhatsApp o desde el formulario." },
        { titulo: "Planificamos", texto: "Asignamos unidades y fechas de carga según tu cosecha y los turnos de descarga." },
        { titulo: "Cargamos y seguimos", texto: "Tus camiones viajan con seguimiento satelital en tiempo real." },
        { titulo: "Entregamos", texto: "Descarga en acopio, planta industrial o puerto, en tiempo y forma." },
    ],
};

// ---------- Acompañamiento al transportista ----------
export const transportista = {
    beneficios: [
        { icono: "combustible", titulo: "Adelanto de gasoil y efectivo", texto: "En todos los viajes que ofrecemos. Salís a la ruta sin poner de tu bolsillo." },
        { icono: "calendario", titulo: "Trabajo todo el año", texto: "Encadenamos campañas de trigo, arroz y cosecha gruesa en 10 provincias." },
        { icono: "cama", titulo: "Parador de Camiones propio", texto: "En Huinca Renancó: playa de descanso, duchas y baños, cocina y comedor y WiFi." },
        { icono: "auricular", titulo: "Un operador que te acompaña", texto: "Atención directa para coordinar cargas, turnos y descargas en cada viaje." },
        { icono: "empresas", titulo: "Cargas de más de 130 empresas", texto: "Acopios, cooperativas, industrias y exportadoras confían en nosotros." },
        { icono: "escudo", titulo: "Viajás con respaldo", texto: "Seguimiento 24/7 y un equipo que responde cuando lo necesitás." },
    ],
    unidades: ["Chasis y acoplado", "Semirremolques cerealeros", "Bateas", "Tolvas"],
    // Calendario de campañas (meses 1-12; inicio > fin cruza el año)
    campanias: [
        { nombre: "Trigo", desde: 11, hasta: 1 },
        { nombre: "Arroz", desde: 12, hasta: 3 },
        { nombre: "Cosecha gruesa: maíz, soja, maní, girasol", desde: 3, hasta: 7 },
        { nombre: "Cargas programadas y fertilizantes", desde: 1, hasta: 12 },
    ],
    pasos: [
        { titulo: "Escribinos", texto: "Por WhatsApp o dejando tus datos y tu tipo de unidad." },
        { titulo: "Te asignamos un operador", texto: "Que te ofrece cargas en tu zona y en tu recorrido." },
        { titulo: "Cargás con adelanto", texto: "Gasoil y efectivo para salir a la ruta." },
    ],
};

// ---------- Zonas de operación: una página por provincia (/transporte-de-granos/<slug>) ----------
// Pensadas para dos búsquedas: empresas que necesitan transporte en la provincia y transportistas
// o empresas de transporte de la zona que quieren sumarse. Todo sale de los datos de las sucursales;
// para mejorar el posicionamiento, conviene sumar localidades, rutas y destinos reales de cada provincia.
export const provincias = [
    {
        slug: "santa-fe", nombre: "Santa Fe", region: "Litoral",
        zona: "los puertos del Gran Rosario",
        sucursales: ["quimili", "villa-huidobro"],
        granos: ["Maíz", "Soja"],
        temporada: "cosecha gruesa, de marzo a julio",
        intro: "Santa Fe es el destino de buena parte de nuestras cargas: llevamos maíz y soja del norte productivo hacia los puertos del Gran Rosario, y conectamos campos y acopios del sur de Córdoba con plantas industriales y puertos.",
    },
    {
        slug: "buenos-aires", nombre: "Buenos Aires", region: "Región pampeana",
        zona: "el oeste de la provincia de Buenos Aires",
        sucursales: ["villa-huidobro"],
        granos: ["Maíz", "Soja", "Girasol", "Maní"],
        temporada: "cosecha gruesa, de marzo a julio",
        intro: "Desde nuestra sucursal de Villa Huidobro coordinamos camiones para campos y acopios del oeste bonaerense, con viajes a planta industrial y a puerto.",
    },
    {
        slug: "cordoba", nombre: "Córdoba", region: "Sur de Córdoba",
        zona: "el sur de Córdoba y el departamento General Roca",
        sucursales: ["villa-huidobro", "huinca-renanco"],
        granos: ["Maíz", "Soja", "Girasol", "Maní"],
        temporada: "cosecha gruesa, de marzo a julio",
        intro: "En el sur de Córdoba tenemos dos sucursales, Villa Huidobro y Huinca Renancó, y nuestro Parador de Camiones propio. Movemos maíz, soja, girasol y maní de productores, acopios y cooperativas, y transportamos fertilizantes a granel.",
    },
    {
        slug: "san-luis", nombre: "San Luis", region: "Región de Cuyo",
        zona: "las zonas productivas de San Luis vecinas al sur de Córdoba",
        sucursales: ["villa-huidobro", "huinca-renanco"],
        granos: ["Maíz", "Soja", "Girasol", "Maní"],
        temporada: "cosecha gruesa, de marzo a julio",
        intro: "Atendemos a productores y acopios de San Luis desde nuestras sucursales de Villa Huidobro y Huinca Renancó, en el límite con la provincia, con camiones para la cosecha y viajes a planta y a puerto.",
    },
    {
        slug: "la-pampa", nombre: "La Pampa", region: "Región pampeana",
        zona: "el norte de La Pampa",
        sucursales: ["villa-huidobro", "huinca-renanco"],
        granos: ["Maíz", "Soja", "Girasol", "Maní"],
        temporada: "cosecha gruesa, de marzo a julio",
        intro: "Nuestras sucursales de Villa Huidobro y Huinca Renancó están en el límite con La Pampa: desde ahí coordinamos la cosecha de maíz, soja, girasol y maní del norte pampeano.",
    },
    {
        slug: "chaco", nombre: "Chaco", region: "Litoral (NEA)",
        zona: "las zonas arroceras de Chaco",
        sucursales: ["corrientes"],
        granos: ["Arroz"],
        temporada: "cosecha de arroz, de diciembre a marzo",
        intro: "Desde nuestra oficina de Corrientes Capital coordinamos la cosecha de arroz con cáscara en Chaco, con camiones durante toda la campaña.",
    },
    {
        slug: "santiago-del-estero", nombre: "Santiago del Estero", region: "Norte productivo (NOA)",
        zona: "Quimilí, Campo Gallo, Otumpa y el norte productivo",
        sucursales: ["quimili"],
        granos: ["Maíz", "Soja"],
        temporada: "cosecha gruesa, de marzo a julio",
        intro: "Con la sucursal de Quimilí, abierta en 2026, llegamos de forma directa a una de las principales zonas productoras de maíz y soja del norte argentino, con cargas hacia los puertos del Gran Rosario.",
    },
    {
        slug: "corrientes", nombre: "Corrientes", region: "Litoral (NEA)",
        zona: "la provincia de Corrientes",
        sucursales: ["corrientes"],
        granos: ["Arroz", "Soja", "Maíz"],
        temporada: "cosecha de arroz, de diciembre a marzo",
        intro: "Nuestra oficina de Corrientes Capital, en la estación Shell Virgen de Itatí, coordina la cosecha de arroz del Litoral. El arroz es nuestro segundo grano en viajes: más de 3.500 en 2026.",
    },
    {
        slug: "entre-rios", nombre: "Entre Ríos", region: "Litoral",
        zona: "las zonas arroceras de Entre Ríos",
        sucursales: ["corrientes"],
        granos: ["Arroz"],
        temporada: "cosecha de arroz, de diciembre a marzo",
        intro: "Coordinamos la cosecha de arroz con cáscara de Entre Ríos desde nuestra oficina de Corrientes Capital, con camiones para cada etapa de la campaña.",
    },
    {
        slug: "formosa", nombre: "Formosa", region: "Litoral (NEA)",
        zona: "las zonas arroceras de Formosa",
        sucursales: ["corrientes"],
        granos: ["Arroz"],
        temporada: "cosecha de arroz, de diciembre a marzo",
        intro: "Desde Corrientes Capital coordinamos la cosecha de arroz con cáscara en Formosa, con camiones durante toda la campaña.",
    },
];
export const getProvincia = (slug) => provincias.find((p) => p.slug === slug);
