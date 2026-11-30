// Utilidades geográficas: distancias y proyección de puntos sobre una ruta.

const GEO = {
  km(a, b) {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
  },
  // Prepara una línea [[lat,lon],...] con kilómetros acumulados
  preparar(linea) {
    const acum = [0];
    for (let i = 1; i < linea.length; i++) acum.push(acum[i - 1] + GEO.km(linea[i - 1], linea[i]));
    return { linea, acum, total: acum.at(-1) };
  },
  // Proyecta un punto sobre la ruta: devuelve km a lo largo de la ruta y distancia a ella.
  // Aproximación plana local, suficiente para distancias de pocos km.
  proyectar(ruta, p) {
    const { linea, acum } = ruta;
    let mejor = { d: Infinity, km: 0, i: 0 };
    const cosLat = Math.cos(p[0] * Math.PI / 180);
    for (let i = 0; i < linea.length - 1; i++) {
      const a = linea[i], b = linea[i + 1];
      // Descartar rápido segmentos lejanos (más de ~0,5 grados)
      if (Math.abs(a[0] - p[0]) > 0.6 && Math.abs(b[0] - p[0]) > 0.6) continue;
      const ax = a[1] * cosLat, ay = a[0], bx = b[1] * cosLat, by = b[0], px = p[1] * cosLat, py = p[0];
      const dx = bx - ax, dy = by - ay;
      const L2 = dx * dx + dy * dy;
      let t = L2 ? ((px - ax) * dx + (py - ay) * dy) / L2 : 0;
      t = Math.max(0, Math.min(1, t));
      const q = [ay + t * dy, (ax + t * dx) / cosLat];
      const d = GEO.km(p, q);
      if (d < mejor.d) mejor = { d, km: acum[i] + t * (acum[i + 1] - acum[i]), i, q };
    }
    return mejor;
  },
  // Corta la ruta entre dos km
  tramo(ruta, km1, km2) {
    const { linea, acum } = ruta;
    const out = [];
    for (let i = 0; i < linea.length; i++) if (acum[i] >= km1 && acum[i] <= km2) out.push(linea[i]);
    return out;
  },
  // Punto a cierto km de la ruta
  puntoEn(ruta, km) {
    const { linea, acum } = ruta;
    let i = acum.findIndex((a) => a >= km);
    if (i <= 0) return linea[Math.max(0, i)];
    const t = (km - acum[i - 1]) / (acum[i] - acum[i - 1] || 1);
    return [linea[i - 1][0] + t * (linea[i][0] - linea[i - 1][0]), linea[i - 1][1] + t * (linea[i][1] - linea[i - 1][1])];
  },
};
window.GEO = GEO;

// Ciudades para el planificador de viajes
window.CIUDADES = [
  ["Arica", -18.4783, -70.3126], ["Iquique", -20.2307, -70.1357], ["Calama", -22.4544, -68.9294], ["Antofagasta", -23.6509, -70.3975],
  ["Copiapó", -27.3668, -70.3314], ["Vallenar", -28.5708, -70.7581], ["La Serena", -29.9027, -71.2519], ["Ovalle", -30.6015, -71.1997],
  ["Los Vilos", -31.9113, -71.5108], ["Viña del Mar", -33.0245, -71.5518], ["Valparaíso", -33.0472, -71.6127], ["Los Andes", -32.8337, -70.5982],
  ["Santiago", -33.4489, -70.6693], ["San Antonio", -33.5933, -71.6217], ["Rancagua", -34.1708, -70.7444], ["Pichilemu", -34.3870, -72.0036],
  ["San Fernando", -34.5855, -70.9890], ["Curicó", -34.9828, -71.2394], ["Talca", -35.4264, -71.6554], ["Linares", -35.8467, -71.5931],
  ["Chillán", -36.6066, -72.1034], ["Concepción", -36.8270, -73.0503], ["Los Ángeles", -37.4697, -72.3537], ["Temuco", -38.7359, -72.5904],
  ["Pucón", -39.2722, -71.9775], ["Valdivia", -39.8142, -73.2459], ["Osorno", -40.5740, -73.1336], ["Puerto Varas", -41.3195, -72.9854],
  ["Puerto Montt", -41.4689, -72.9411], ["Castro", -42.4800, -73.7624],
];
