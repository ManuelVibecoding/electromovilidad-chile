// Normaliza los registros de la SEC y arma los sitios (sin duplicados).
// Misma lógica que scripts/referencia_build_kmz.py:
//  - agrupa por coordenada redondeada a 4 decimales (unos 10 m)
//  - se queda con el registro más completo: con operador, con precio, más cargadores
//  - toma la potencia y los conectores máximos del grupo (no suma, para no contar doble)

(function () {
  const crudo = window.DATOS_SEC;
  if (!crudo) { window.SITIOS = []; return; }

  const GRUPO_OP = {
    "Copec Voltex": "voltex",
    "Enel X": "enelx",
    "Enex / Enerlink": "enex",
    "Tesla": "tesla",
    "SAESA": "saesa",
    "Sin operador informado": "sinop",
  };
  const OPERADORES = {
    voltex: { nombre: "Copec Voltex", color: "#6250d6" },
    enelx: { nombre: "Enel X", color: "#eb6834" },
    enex: { nombre: "Enex / Enerlink", color: "#1baf7a" },
    tesla: { nombre: "Tesla", color: "#52514e" },
    saesa: { nombre: "SAESA", color: "#52514e" },
    otros: { nombre: "Otros (CHASS, TE Mobility, Chilquinta, Edelmag y otros)", color: "#52514e" },
    sinop: { nombre: "Sin operador informado", color: "#b5b4ae" },
  };

  const CAT_VOLTEX = {
    ultra: "Ultra rápida (150 kW o más)",
    rapida: "Rápida (DC bajo 150 kW)",
    urbano: "Urbano en calle o plaza (AC)",
    destino: "Destino: hoteles, viñas, malls, edificios (AC)",
    hub: "Hubs de unos 100 cargadores en malls",
    pend: "En proceso (sin operador informado aún)",
  };

  const LUGARES = {
    eds: "Estación de servicio o electrolinera",
    mall: "Mall, supermercado o tienda",
    turismo: "Hotel, viña, restorán o turismo",
    calle: "Calle o plaza",
    edificio: "Edificio o estacionamiento",
    otro: "Otro o no informado",
  };

  const VEL = { lenta: "Lenta (solo AC)", rapida: "Rápida (DC bajo 150 kW)", ultra_rapida: "Ultra rápida (DC 150 kW o más)" };
  const ESTADOS = { disponible: "Disponible", ocupado: "Ocupado", no_disponible: "No disponible", fuera_de_linea: "Fuera de línea" };

  function normConectores(lista) {
    const s = new Set();
    for (const c of lista || []) {
      if (c === "GB" || c === "T DC" || /^GB\/T/.test(c)) s.add("GB/T");
      else if (c) s.add(c);
    }
    return [...s];
  }

  // Tipo de lugar: el informado por la SEC, o inferido del nombre si viene vacío u "OTRO".
  function lugar(r) {
    const t = r.tipo_lugar;
    const directo = { "ELECTROESTACIÓN": "eds", "ELECTROLINERA": "eds", "CENTRO COMERCIAL": "mall", "HOTEL": "turismo", "RESTAURANT": "turismo", "CALLE": "calle", "PLAZA": "calle", "EDIFICIO": "edificio" };
    if (directo[t]) return { k: directo[t], inferido: false };
    const n = (r.nombre || "").toUpperCase();
    const reglas = [
      ["eds", /\bEDS\b|ARAMCO|PETROBRAS|SHELL|ENEX|ESTACI[OÓ]N DE SERVICIO|ELECTROLINERA|ELECTRO ?ESTACI|ZONA DE DESCANSO|RUTA \d|SUPERCHARGER|SUPERCARGADOR/],
      ["mall", /MALL|ESPACIO URBANO|MOVICENTER|OUTLET|STRIP|PARQUE ARAUCO|PORTAL |BOULEVARD|SODIMAC|LIDER|TOTTUS|JUMBO|UNIMARC|SUPERMERCADO|EASY|CENCO|PASEO|ARAUCANO/],
      ["turismo", /HOTEL|RESORT|VI[ÑN]A|WINE|CASINO|ENJOY|LODGE|TERMAS|CABA[ÑN]AS|RESTAUR|MC ?DONALD|BODEGA/],
      ["calle", /CARGADOR(ES)? EL[EÉÈ]CTRICO|URBANO|FRENTE N|PLAZA|CALLE|AVENIDA/],
      ["edificio", /EDIFICIO|PARKING|ESTACIONAMIENTO|INMOBILIARIA|CONDOMINIO/],
      ["eds", /COPEC/],
    ];
    for (const [k, re] of reglas) if (re.test(n)) return { k, inferido: true };
    if (t === "AEROPUERTO") return { k: "otro", inferido: false };
    return { k: "otro", inferido: !t };
  }

  function catVoltex(s) {
    if (s.grupo !== "voltex") return null;
    const n = s.nombre.toUpperCase();
    if (s.en_proceso) return "pend";
    if (s.cargadores >= 50) return "hub";
    if (s.conectores_dc > 0 && s.potencia_max_kw >= 150) return "ultra";
    if (s.conectores_dc > 0) return "rapida";
    if (["CALLE", "PLAZA"].includes(s.tipo_lugar) || n.includes("URBANO") || /CARGADOR(ES)? EL[EÉ]CTRICO/.test(n) ||
        (s.potencia_max_kw >= 22 && ["ETREL", "EFACEC"].includes(s.marca))) return "urbano";
    return "destino";
  }

  const regs = crudo.cargadores.map((r) => ({ ...r, conectores: normConectores(r.conectores) }));

  // Deduplicación por coordenada
  const grupos = new Map();
  for (const r of regs) {
    const k = r.lat.toFixed(4) + "," + r.lon.toFixed(4);
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(r);
  }
  const puntaje = (r) => [r.operador === "Sin operador informado" ? 1 : 0, r.precio_min == null ? 1 : 0, -r.cargadores];
  const cmp = (a, b) => { const x = puntaje(a), y = puntaje(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

  let duplicados = 0;
  const sitios = [];
  for (const g of grupos.values()) {
    g.sort(cmp);
    const s = { ...g[0] };
    s.ids = g.map((x) => x.id_sec);
    if (g.length > 1) {
      duplicados += g.length - 1;
      s.potencia_max_kw = Math.max(...g.map((x) => x.potencia_max_kw));
      s.conectores_dc = Math.max(...g.map((x) => x.conectores_dc));
      s.conectores_ac = Math.max(...g.map((x) => x.conectores_ac));
      s.conectores = [...new Set(g.flatMap((x) => x.conectores))];
      s.direccion = s.direccion || g.find((x) => x.direccion)?.direccion || null;
      s.horario = s.horario || g.find((x) => x.horario)?.horario || null;
      if (s.precio_min == null) {
        const p = g.find((x) => x.precio_min != null);
        if (p) { s.precio_min = p.precio_min; s.precio_max = p.precio_max; }
      }
    }
    if (s.conectores_dc > 0) s.velocidad = s.potencia_max_kw >= 150 ? "ultra_rapida" : "rapida";
    s.grupo = GRUPO_OP[s.operador] || "otros";
    s.cat = catVoltex(s);
    s.hub = s.cargadores >= 50;
    const l = lugar(s);
    s.lugar = l.k;
    s.lugar_inferido = l.inferido;
    s.total_estado = U.suma(Object.values(s.estado || {}));
    s.es24 = s.abierto_24h || s.horario === "24 horas" || /00:00-23:59/.test(s.horario || "");
    sitios.push(s);
  }

  window.META = crudo.meta;
  window.SITIOS = sitios;
  window.DUPLICADOS = duplicados;
  window.OPERADORES = OPERADORES;
  window.CAT_VOLTEX = CAT_VOLTEX;
  window.LUGARES = LUGARES;
  window.VEL = VEL;
  window.ESTADOS = ESTADOS;

  // Precios de referencia sacados de los datos (para Mi auto y Números clave)
  const v = sitios.filter((s) => s.grupo === "voltex");
  const medianaCat = (cat, campo) => U.mediana(v.filter((s) => s.cat === cat).map((s) => s[campo]));
  window.PRECIOS_DATOS = {
    voltex_destino: medianaCat("destino", "precio_max"),
    voltex_urbano: medianaCat("urbano", "precio_max"),
    voltex_rapida: medianaCat("rapida", "precio_max"),
    voltex_ultra: medianaCat("ultra", "precio_max"),
    enelx: U.mediana(sitios.filter((s) => s.grupo === "enelx").map((s) => s.precio_max)),
    enex: U.mediana(sitios.filter((s) => s.grupo === "enex").map((s) => s.precio_max)),
    enex_min: Math.min(...sitios.filter((s) => s.grupo === "enex" && s.precio_min).map((s) => s.precio_min)),
    enex_max: Math.max(...sitios.filter((s) => s.grupo === "enex" && s.precio_max).map((s) => s.precio_max)),
  };
})();
