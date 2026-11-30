// Fuentes, supuestos y fichas de autos.
// Regla: cada cifra lleva su fuente (F.xxx) o va marcada como supuesto.
// Nada de aquí es dato interno de Copec Voltex.

window.F = {
  sec: { t: "SEC, plataforma de interoperabilidad de cargadores públicos", u: "https://cargadorespublicos.cl/" },
  sec_reporte: { t: "SEC, Reporte Nacional de Infraestructura de Recarga 2026 (vía Reporte Minero, sep. 2026)", u: "https://www.reporteminero.cl/noticia/noticias/2026/09/sec-reporte-nacional-infraestructura-recarga-vehiculos-electricos-chile-2026" },
  forbes: { t: "Forbes Chile BrandVoice, 15 oct. 2026 (según la empresa)", u: "https://forbes.cl/brandvoice/2026-10-15/copec-voltex-amplia-su-infraestructura-ante-el-crecimiento-de-la-electromovilidad-en-chile/" },
  dtpm: { t: "Reporte Minero, feb. 2026: seis electroterminales para 559 buses", u: "https://www.reporteminero.cl/noticia/energias-limpias/2026/02/copec-seis-electroterminales-santiago-559-buses-electricos-energia-renovable" },
  codelco: { t: "Portal Minero: proyecto de electromovilidad Copec y Codelco", u: "https://www.portalminero.com/copec-implementara-el-proyecto-de-electromovilidad-mas-grande-de-la-mineria-en-chile" },
  sotraser: { t: "Reporte Minero, dic. 2024: Sotraser, Walmart y Andes Motor", u: "https://www.reporteminero.cl/noticia/noticias/2024/12/centro-de-carga-y-flota-de-camiones-electricos-mas-grande-de-sudamerica" },
  trapananda: { t: "Portal Innova: remolcador eléctrico Trapananda", u: "https://portalinnova.cl/?p=156168" },
  tesla_alianza: { t: "Diario Financiero, ene. 2026: Tesla y Copec", u: "https://www.df.cl/empresas/industria/tesla-y-copec-invierten-en-nueva-red-de-carga-ultra-rapida-en-las" },
  df_larrondo: { t: "Diario Financiero, suplemento 9 sep. 2026 (entrevista a F. Larrondo; encuesta CMS y Feedback)", u: "https://www.df.cl/noticias/site/docs/20260908/20260908180919/suplemento_20260909.pdf" },
  copec_utilidad: { t: "Diario Estrategia: utilidad de Empresas Copec a septiembre 2026", u: "https://www.diarioestrategia.cl/texto-diario/mostrar/6081566/empresas-copec-eleva-utilidad-58-alcanza-us1001-millones-septiembre" },
  buses_mtt: { t: "Reporte Minero, feb. 2026: Santiago supera los 4.000 buses eléctricos (MTT)", u: "https://www.reporteminero.cl/noticia/energias-limpias/2026/02/santiago-supera-los-4000-buses-electricos-y-consolida-la-mayor-flota-cero-emision-de-latinoamerica" },
  anac: { t: "ANAC, Informe cero y bajas emisiones, julio 2026", u: "https://www.anac.cl/wp-content/uploads/2026/08/07-ANAC-Informe-Cero-y-Bajas-Emisiones-Julio-2026.pdf" },
  ventas_s1: { t: "Cooperativa, 31 jul. 2026: eléctricos más vendidos del primer semestre (ANAC)", u: "https://cooperativa.cl/noticias/tecnologia/industria/automoviles/venta-de-autos-verdes-crecio-105-durante-el-primer-semestre/2026-07-31/171446.html" },
  enel_bt1: { t: "Reporte Minero, jun. 2026: tarifa BT1 Enel Gran Santiago", u: "https://www.reporteminero.cl/noticia/noticias/2026/06/costo-calefaccion-electrica-chile-tarifa-luz" },
  bencina: { t: "24 Horas: precio de la bencina 93 al 10 nov. 2026", u: "https://www.24horas.cl/te-sirve/bencinas-precios-mas-baratos-chile-comunas" },
  cne_lic: { t: "CNE, adjudicación Licitación de Suministro 2025/02 (Enel Generación, US$98,7/MWh)", u: "https://www.cne.cl/wp-content/uploads/2026/01/Comunicado-CNE-Adjudicacion-Licitacion-de-Suministro-2025-02_Final.pdf" },
  diesel: { t: "Urvan, monitor de combustible: diésel promedio nacional cerca de $1.500/L (24 nov. 2026, 1.750 estaciones)", u: "https://geturvan.com/recursos/monitor-combustible/" },
  diesel_enap: { t: "ENAP vía Duplos: variación $0 en diésel del 26 nov. al 2 dic. 2026", u: "https://duplos.cl/dato-util/enap-precios-combustibles-26-noviembre-2026-bencinas-diesel-parafina-af604b11fc/286904/2026/11/26/" },
  diesel_baja: { t: "BioBioChile, 12 nov. 2026: diésel baja $142 y precios congelados hasta marzo 2027", u: "https://www.biobiochile.cl/noticias/nacional/chile/2026/11/12/diesel-cae-142-y-gobierno-congela-combustibles-hasta-marzo-2027-el-acuerdo-que-divide-a-camioneros.shtml" },
  dolar: { t: "El Desconcierto, 19 nov. 2026: dólar sobre $1.014", u: "https://eldesconcierto.cl/actualidad/dolar-supera-los-1014-chile-y-alcanza-su-mayor-valor-casi-dos-anos-n5464236" },
  at43: { t: "Enel Distribución: cómo es la tarifa AT4.3 (demanda en horas punta)", u: "https://www.eneldistribucion.cl/preguntas-frecuentes/Empresas/Empresas-e-Instituciones/Tarifas-y-Acuerdos/Como-es-la-tarifa-AT43" },
  at43_ej: { t: "Mapache.ai, calculadora de tarifas reguladas (ejemplo AT4.3 Enel, 120 kW en punta)", u: "https://mapache.ai/energia/tarifas" },
  punta: { t: "Mapache.ai: horas punta 2026 (abril a agosto, 18:00 a 22:00)", u: "https://mapache.ai/energia/guias/horas-punta" },
  icct2019: { t: "ICCT (2019), Estimating electric vehicle charging infrastructure costs: hardware 50 kW US$28.401; 150 kW US$75.000", u: "https://theicct.org/wp-content/uploads/2021/06/ICCT_EV_Charging_Cost_20190813.pdf" },
  wallbox_cl: { t: "Reporte Minero, abr. 2025: estudio de costos de cargadores en Chile (wallbox 7 kW, US$2.600 promedio)", u: "https://www.reporteminero.cl/noticia/noticias/2025/04/estudio-costos-cargadores-autos-electricos-chile-2025" },
  bus_rt: { t: "Energiminas, sep. 2024: 65 buses eléctricos en Radomiro Tomic (batería 350 kWh, 260 a 280 km)", u: "https://energiminas.com/2024/09/17/division-radomiro-tomic-de-codelco-estreno-una-flota-de-65-buses-electricos" },
  bus_chuqui: { t: "Energiminas, may. 2023: 40 buses eléctricos en Chuquicamata (unos US$320 mil por bus, 300 km)", u: "https://energiminas.com/2023/05/11/chuquicamata-codelco-pone-en-operacion-su-flota-de-40-buses-electricos-para-el-traslado-de-personal/" },
  teniente: { t: "Codelco: flota eléctrica de El Teniente (1,1 millones de litros al año; un cuarto del costo por km)", u: "https://codelco.com/flota-electrica-de-buses-de-el-teniente-disminuyo-en-2-800-toneladas-las" },
  icct_camion: { t: "ICCT (jun. 2026), caso Vitasoy: tractocamión eléctrico 145 kWh/100 km contra diésel 40 L/100 km (fichas de fabricante)", u: "https://theicct.org/wp-content/uploads/2026/06/ID-585-%E2%80%93-Vitasoy-ZETs_working-paper_final.pdf" },
  icct_ue: { t: "ICCT (ago. 2025): tractocamiones eléctricos en la UE consumen en promedio 65% menos energía que el diésel equivalente", u: "https://theicct.org/publication/rw-use-cases-for-zet-heavy-tractor-trailers-for-goods-transport-in-the-eu-aug25/" },
  maxus_es: { t: "Maxus España, ficha eDeliver 3 (feb. 2023): 48 kWh netos, 22,4 kWh/100 km WLTP, AC 7,2 kW", u: "https://www.maxus-automotive.es/themes/maxus-landing/assets/docs/Ficha-eDELIVER-3-Feb.23.pdf" },
};

// Supuestos editables. "f" = fuente; "sup" = texto si es supuesto propio.
window.SUP = {
  dolar: { v: 1010, f: "dolar", nota: "Redondeado; el 19 nov. 2026 cerró sobre $1.014." },
  luz_casa: { v: 236, f: "enel_bt1", nota: "BT1 Enel Gran Santiago, junio 2026. En julio subió cerca de 4%." },
  bencina93: { v: 1567, f: "bencina", nota: "Precio al 10 nov. 2026; los precios cambian cada semana." },
  diesel: { v: 1500, f: "diesel", nota: "Promedio nacional al 24 nov. 2026 (RM, cerca de $1.463). ENAP: sin variación hasta el 2 dic." },
  rend_bencina: { v: 7, sup: "Supuesto: auto a bencina comparable gasta 7 L/100 km. Ajústalo." },
  perdida_ac: { v: 10, sup: "Supuesto: en carga AC se pierde cerca de 10% entre el cargador y la batería." },
  perdida_dc: { v: 5, sup: "Supuesto: en carga DC se pierde cerca de 5%." },
  factor_dc: { v: 75, sup: "Supuesto: entre 10% y 80% la potencia DC promedio es cerca de 75% del máximo que acepta el auto (curva de carga). Se contrastó con datos de fabricantes: Kwid 15-80% en 40 min a 30 kW (87%) y Geely EX2 30-80% en 21 min a 70 kW (80%)." },
  // Operador de carga
  costo_energia: { v: 125, sup: "Supuesto: precio de licitación regulada CNE 2026 (US$98,7/MWh, cerca de $100/kWh) más 25% por transmisión y distribución. Un operador grande puede negociar menos.", f: "cne_lic" },
  cargo_potencia: { v: 10000, sup: "Supuesto derivado: unos $11.930 por kW al mes con IVA (cerca de $10.000 neto), calculado de un ejemplo AT4.3 Enel con 120 kW en punta. No es tarifa oficial: revisar el pliego vigente.", f: "at43_ej" },
  iva: { v: 19, nota: "Los precios públicos por kWh incluyen IVA; el ingreso del operador es el precio dividido por 1,19." },
};

// Tipos de cargador para "La economía de un cargador".
// Inversión en pesos (equipo + instalación). Todo editable.
window.TIPOS_CARGADOR = {
  ultra: {
    nombre: "Ultra rápido 180 kW (DC)", kw: 180, precio: 495, horas: 2, vida: 10, om: 4, entrega: 70,
    inversion: 110000000,
    nota_inv: "Supuesto: ICCT 2019 da US$75.000 solo en hardware para 150 kW; se suma cerca de 45% por instalación y obras (180 kW, US$110.000 a $1.010).",
    f_inv: "icct2019",
    nota_precio: "Precio Voltex más común en sus sitios ultra rápidos (datos SEC).",
  },
  rapido: {
    nombre: "Rápido 50 kW (DC)", kw: 50, precio: 450, horas: 2, vida: 10, om: 5, entrega: 80,
    inversion: 45000000,
    nota_inv: "Supuesto: ICCT 2019 da US$28.401 en hardware para 50 kW; se suma cerca de 55% por instalación (US$45.000).",
    f_inv: "icct2019",
    nota_precio: "Tope del rango Voltex en sus sitios rápidos (datos SEC: $370 AC y $450 DC).",
  },
  urbano: {
    nombre: "Urbano 22 kW (AC, en calle)", kw: 22, precio: 415, horas: 3, vida: 8, om: 6, entrega: 40,
    inversion: 8000000,
    nota_inv: "Supuesto sin fuente directa: equipo AC trifásico con red y obra civil en vía pública. Ajústalo con una cotización.",
    f_inv: null,
    nota_precio: "Precio Voltex de sus cargadores urbanos (datos SEC). Entrega 40%: la mayoría de los autos carga AC a 6,6 a 11 kW, no a 22.",
  },
  destino: {
    nombre: "Destino 7,4 kW (AC, hotel o mall)", kw: 7.4, precio: 315, horas: 3, vida: 8, om: 6, entrega: 90,
    inversion: 3500000,
    nota_inv: "Supuesto: estudio Chile 2025 da US$2.600 por un wallbox residencial de 7 kW; uno público con red y medición cuesta más (se usa $3,5 millones).",
    f_inv: "wallbox_cl",
    nota_precio: "Precio Voltex de sus cargadores de destino (datos SEC).",
  },
};

// Fichas de autos (aprox., tu versión puede variar).
// bat = batería útil kWh; cons = kWh/100 km; ac, dc = kW máximos que acepta el auto.
window.AUTOS = [
  {
    id: "model_y", nombre: "Tesla Model Y RWD", bat: 60, cons: 12.9, ac: 11, dc: 250, dc_con: "CCS 2", ac_con: "Tipo 2",
    notas: [
      ["Autonomía 466 km (aviso de venta 2026, versión Premium RWD)", "https://www.chileautos.cl/vehiculos/detalles/2026-tesla-model-y-electrico-rwd-4x2-at-5p/CL-AD-20889326/"],
      ["Carga DC hasta 250 kW según ficha Tesla Colombia (no precisa versión)", "https://digitalassets.tesla.com/tesla-contents/image/upload/tesla-model-y-technical-specifications-upme-es-co.pdf"],
      ["Batería útil de 60 kWh: supuesto, Tesla no la publica para esta versión. Consumo = batería / autonomía.", null],
      ["AC 11 kW: estándar de Tesla en mercados con Tipo 2; no verificado para Chile.", null],
    ],
  },
  {
    id: "model_3", nombre: "Tesla Model 3 RWD", bat: 60, cons: 11.2, ac: 11, dc: 170, dc_con: "CCS 2", ac_con: "Tipo 2",
    notas: [
      ["Autonomía 534 km WLTP (lanzamiento en Chile, jul. 2026)", "https://noticias.autocosmos.cl/2026/07/30/tesla-redobla-su-apuesta-en-chile-con-la-version-mas-asequible-de-su-model-3"],
      ["Batería 60 kWh (aviso de venta 2026)", "https://www.chileautos.cl/vehiculos/detalles/2026-tesla-model-3-electrico-rwd-4x2-at-4p/CL-AD-21025240/"],
      ["Carga DC hasta 170 kW (prueba The Clinic, versión 2025)", "https://www.theclinic.cl/2025/10/31/tesla-model-3-rwd-a-prueba-el-sedan-que-redefinio-el-minimalismo-y-la-eficiencia/"],
      ["AC 11 kW: estándar de Tesla en mercados con Tipo 2; no verificado para Chile.", null],
    ],
  },
  {
    id: "ex30", nombre: "Volvo EX30 (un motor, autonomía extendida)", bat: 64, cons: 13.5, ac: 11, dc: 153, dc_con: "CCS 2", ac_con: "Tipo 2",
    notas: [
      ["Batería 64 kWh útiles (69 kWh totales)", "https://www.edmunds.com/car-news/2025-volvo-ex30-first-look.html"],
      ["Carga DC hasta 153 kW", "https://www.km77.com/coches/volvo/ex30/2023/informacion"],
      ["Consumo 13,5 kWh/100 km WLTP", "https://evkx.net/es/models/volvo/ex30/ex30_single_motor_extended_range/"],
      ["Carga AC de 11 kW (ficha Volvo Paraguay)", "https://www.volvocars.com/py/cars/ex30-electric/specifications/"],
    ],
  },
  {
    id: "edeliver3", nombre: "Maxus eDeliver 3 (furgón)", bat: 48, cons: 22.4, ac: 7.2, dc: 50, dc_con: "CCS 2", ac_con: "Tipo 2",
    notas: [
      ["Batería 50,2 kWh LFP en Chile; 48 kWh netos en la ficha española", "https://noticias.autocosmos.cl/2023/10/13/experiencia-e-maxus-suma-soldados-en-el-segmento-de-los-comerciales-electricos"],
      ["Consumo 22,4 kWh/100 km WLTP y AC 7,2 kW (ficha España)", F_URL("maxus_es")],
      ["Carga DC 50 kW (Fastned)", "https://www.fastnedcharging.com/en/brands-overview/maxus"],
    ],
  },
  {
    id: "kwid", nombre: "Renault Kwid E-Tech", bat: 26.8, cons: 11.9, ac: 7.4, dc: 30, dc_con: "CCS 2", ac_con: "Tipo 2",
    notas: [
      ["Batería 26,8 kWh; DC 30 kW (15-80% en 40 min); AC 7,4 kW (ficha Renault Chile 2026)", "https://www.renault.cl/media/t2ilo0qy/ficha-kwid-etech-26.pdf"],
      ["Autonomía 226 km en ciclo 3CV; consumo = batería / 226 km", "https://www.theclinic.cl/2026/03/18/renault-kwid-e-tech-en-chile/"],
    ],
  },
  {
    id: "yuan_plus", nombre: "BYD Yuan Plus EV (GS)", bat: 60.48, cons: 14.4, ac: 7, dc: 80, dc_con: "CCS 2", ac_con: "Tipo 2",
    notas: [
      ["Batería 60,48 kWh, 420 km WLTP referencial, AC 7 kW, DC 80 kW (ficha BYD Chile 2026.07). Consumo = batería / 420 km.", "https://www.byd.com/material/__CN/byd-site/cl/new-flyers/2207/FICHA%20TECNICA%20-%20YUAN%20PLUS%20-%202026.07.pdf"],
    ],
  },
  {
    id: "dolphin_mini", nombre: "BYD Dolphin Mini (GS)", bat: 38, cons: 12.2, ac: 6.6, dc: 40, dc_con: "CCS 2", ac_con: "Tipo 2",
    notas: [
      ["Batería 38 kWh, AC 6,6 kW, DC 40 kW (versión GS)", "https://www.latercera.com/mtonline/noticia/debuta-en-chile-el-byd-dolphin-mini-el-auto-electrico-mas-accesible-de-la-marca/DZBO3AE7KVH5HJMKCFJSMQZL2U/"],
      ["Consumo real 12,2 kWh/100 km (prueba Autocosmos)", "https://noticias.autocosmos.cl/2024/09/26/test-drive-byd-dolphin-mini-un-buen-acceso-a-la-electrificacion"],
    ],
  },
  {
    id: "ex2", nombre: "Geely EX2", bat: 39.4, cons: 12.1, ac: 6.6, dc: 70, dc_con: "CCS 2", ac_con: "Tipo 2",
    notas: [
      ["Batería 39,4 kWh, 325 km WLTP, DC 70 kW (30-80% en 21 min)", "https://www.latercera.com/mtonline/noticia/geely-presenta-en-chile-el-ex2-un-hatchback-electrico-de-traccion-trasera-pensado-para-la-ciudad/"],
      ["AC 6,6 kW según fichas de otros mercados; no confirmado para Chile", "https://evse.com.au/ev-car-guide/geely/geely-ex2/"],
    ],
  },
  {
    id: "ignite30x", nombre: "JAC Ignite 30X", bat: 41, cons: 14.0, ac: 6.6, dc: 60, dc_con: "CCS 2", ac_con: "Tipo 2",
    notas: [
      ["Batería 41 kWh (lanzamiento en Chile)", "https://www.24horas.cl/motores-24/lanzamientos/cuenta-con-un-diseno-muy-atractivo-y-de-estetica-retro-lanzan-en-chile-jac"],
      ["AC 6,6 kW y DC cerca de 60 kW (ABRP)", "https://abrp.featurebase.app/p/jac-e30x-23"],
      ["Autonomía 293 km WLTP (ficha europea); consumo = batería / 293 km", "https://evkx.net/es/models/jac/e30x/e30x_41_kwh/specifications/"],
    ],
  },
];
// Fotos de Wikimedia Commons (licencias libres). Se cargan desde internet.
(function () {
  const W = "https://thumb.wikimedia.org/wikipedia/commons/thumb/";
  const FOTOS = {
    model_y: [W + "8/82/Tesla_Model_Y_Juniper_Washington_DC_Metro_Area%2C_USA.jpg/960px-Tesla_Model_Y_Juniper_Washington_DC_Metro_Area%2C_USA.jpg", "https://commons.wikimedia.org/wiki/File:Tesla_Model_Y_Juniper_Washington_DC_Metro_Area,_USA.jpg", "OWS Photography", "CC BY 4.0", "Model Y 2025"],
    model_3: [W + "c/ca/2023_Tesla_Model_3_Highland_Long_Range_AWD.jpg/960px-2023_Tesla_Model_3_Highland_Long_Range_AWD.jpg", "https://commons.wikimedia.org/wiki/File:2023_Tesla_Model_3_Highland_Long_Range_AWD.jpg", "Chanokchon", "CC BY-SA 4.0", "Model 3 2024 (versión Long Range en la foto)"],
    ex30: [W + "e/ec/Volvo_EX30_1X7A1950.jpg/960px-Volvo_EX30_1X7A1950.jpg", "https://commons.wikimedia.org/wiki/File:Volvo_EX30_1X7A1950.jpg", "Alexander-93", "CC BY-SA 4.0", null],
    edeliver3: [W + "a/a1/Maxus_eDeliver_3_1X7A1564.jpg/960px-Maxus_eDeliver_3_1X7A1564.jpg", "https://commons.wikimedia.org/wiki/File:Maxus_eDeliver_3_1X7A1564.jpg", "Alexander Migl", "CC BY-SA 4.0", null],
    kwid: [W + "a/a4/2023_Dacia_Spring_1X7A6327.jpg/960px-2023_Dacia_Spring_1X7A6327.jpg", "https://commons.wikimedia.org/wiki/File:2023_Dacia_Spring_1X7A6327.jpg", "Alexander Migl", "CC BY-SA 4.0", "En la foto, Dacia Spring: el mismo auto con la marca europea"],
    yuan_plus: [W + "7/78/BYD_Atto_3_1X7A6495.jpg/960px-BYD_Atto_3_1X7A6495.jpg", "https://commons.wikimedia.org/wiki/File:BYD_Atto_3_1X7A6495.jpg", "Alexander Migl", "CC BY-SA 4.0", "En la foto, BYD Atto 3: el nombre del Yuan Plus en Europa"],
    dolphin_mini: [W + "9/98/2023_BYD_Seagull_%28front%29.jpg/960px-2023_BYD_Seagull_%28front%29.jpg", "https://commons.wikimedia.org/wiki/File:2023_BYD_Seagull_(front).jpg", "User3204", "CC BY-SA 4.0", "En la foto, BYD Seagull: el nombre del Dolphin Mini en China"],
    ex2: [W + "6/6a/2025_Geely_EX2_Max.jpg/960px-2025_Geely_EX2_Max.jpg", "https://commons.wikimedia.org/wiki/File:2025_Geely_EX2_Max.jpg", "Chanokchon", "CC BY-SA 4.0", null],
    ignite30x: [W + "8/86/JAC_E30X_Auto_Zuerich_2024_DSC_6775.jpg/960px-JAC_E30X_Auto_Zuerich_2024_DSC_6775.jpg", "https://commons.wikimedia.org/wiki/File:JAC_E30X_Auto_Zuerich_2024_DSC_6775.jpg", "Alexander-93", "CC BY-SA 4.0", "En la foto, JAC E30X: el nombre del Ignite 30X en otros mercados"],
  };
  const TIPO = { model_y: "SUV mediano", model_3: "Sedán", ex30: "SUV compacto", edeliver3: "Furgón de reparto", kwid: "City car", yuan_plus: "SUV compacto", dolphin_mini: "City car", ex2: "Hatchback", ignite30x: "SUV pequeño" };
  for (const a of window.AUTOS) {
    const f = FOTOS[a.id];
    if (f) a.foto = { img: f[0], pagina: f[1], autor: f[2], licencia: f[3], nota: f[4] };
    a.tipo = TIPO[a.id];
  }
})();

window.AUTOS_NOTA_CONECTOR ="Conector supuesto: CCS 2 para carga rápida y Tipo 2 para AC, el estándar en Chile. Revisa el de tu auto.";

function F_URL(k) { return window.F[k].u; }

// Tipos de vehículo para el simulador de flota (por defecto, editables).
window.VEHICULOS_FLOTA = {
  furgon: {
    nombre: "Furgón de última milla", cons: 22.4, diesel: 9, bat: 48,
    f_cons: "maxus_es", sup_diesel: "Supuesto: furgón diésel comparable, 9 L/100 km.",
  },
  camioneta: {
    nombre: "Camioneta", cons: 25, diesel: 10, bat: 80,
    sup_cons: "Supuesto: camioneta eléctrica, 25 kWh/100 km.", sup_diesel: "Supuesto: camioneta diésel, 10 L/100 km.",
  },
  bus: {
    nombre: "Bus de personal minero", cons: 130, diesel: 35, bat: 350,
    f_cons: "bus_rt", nota_cons: "Derivado: 350 kWh de batería para 260 a 280 km da unos 130 kWh/100 km.",
    sup_diesel: "Supuesto: bus diésel de personal en faena, 35 L/100 km.",
  },
  camion: {
    nombre: "Tractocamión", cons: 145, diesel: 40, bat: 500,
    f_cons: "icct_camion", f_diesel: "icct_camion",
  },
};

// Tamaños de cargador para flotas e inversión por unidad (equipo + instalación, supuestos).
window.CARGADORES_FLOTA = [
  { kw: 22, tipo: "AC", inv: 6000000, nota: "Supuesto: AC 22 kW en recinto privado." },
  { kw: 60, tipo: "DC", inv: 50000000, nota: "Supuesto: escalado desde ICCT 2019 (50 kW US$28.401 en hardware) más instalación." },
  { kw: 120, tipo: "DC", inv: 85000000, nota: "Supuesto: interpolado entre 50 y 150 kW de ICCT 2019, más instalación." },
  { kw: 180, tipo: "DC", inv: 110000000, nota: "Supuesto: igual que el ultra rápido de la economía del cargador." },
];

// Casos precargados del simulador de flota.
window.CASOS_FLOTA = {
  codelco: {
    nombre: "Codelco: buses de personal",
    tipo: "bus", n: 150, km: 200, dias: 360, horas: 8, cargador: 60,
    hecho: "Real: más de 150 buses y 94 puntos de carga en El Teniente, Andina y Chuquicamata, con instalación, mantención y monitoreo remoto.",
    f: "codelco",
    sup: "Supuestos: 200 km por bus al día, 360 días, 8 horas para cargar entre turnos.",
  },
  sotraser: {
    nombre: "Sotraser para Walmart: tractocamiones",
    tipo: "camion", n: 50, km: 300, dias: 330, horas: 10, cargador: 180,
    hecho: "Real: inversión de US$11 millones, 50 tractocamiones eléctricos y un terminal de 20 puntos de carga desarrollado por Copec Voltex (dic. 2024).",
    f: "sotraser",
    sup: "Supuestos: 300 km por camión al día, 330 días, 10 horas para cargar.",
  },
  reparto: {
    nombre: "Reparto urbano: 30 furgones",
    tipo: "furgon", n: 30, km: 90, dias: 300, horas: 10, cargador: 22,
    hecho: "Referencia: 53% de las flotas de empresas recorre menos de 100 km al día y 70% opera en ciudad (encuesta CMS y Feedback a 520 empresas).",
    f: "df_larrondo",
    sup: "Supuestos: 30 furgones, 90 km al día, 300 días, carga nocturna de 10 horas.",
  },
};
