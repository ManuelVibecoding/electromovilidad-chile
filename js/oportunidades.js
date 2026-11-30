// Mapa, modo "Oportunidades": tramos sin carga rápida, zonas donde solo está la competencia
// y estaciones Copec sin carga. Hipótesis propias con datos públicos.

(function () {
  const M = window.MAPA;
  const mapa = M.mapa;
  const CTX = window.CONTEXTO || { rutas: {}, copec: [] };
  const capa = L.layerGroup();
  const OPS = window.OPERADORES;
  const S = window.SITIOS.filter((s) => !s.hub && s.cat !== "pend");
  const DC = S.filter((s) => s.conectores_dc > 0);
  const DCV = DC.filter((s) => s.grupo === "voltex");
  const DCC = DC.filter((s) => s.grupo !== "voltex");
  let vista = "tramos";
  const ui = { tramosQuien: "todos", tramosMin: 80, compRadio: 5, copecMin: 30 };

  // ---------- Preparación (una vez) ----------
  const RUTAS = Object.entries(CTX.rutas).map(([k, r]) => ({ k, nombre: r.nombre, ruta: GEO.preparar(r.linea) }));
  for (const R of RUTAS) {
    R.sitios = DC.map((s) => ({ s, p: GEO.proyectar(R.ruta, [s.lat, s.lon]) })).filter((x) => x.p.d <= 3)
      .map((x) => ({ s: x.s, km: x.p.km })).sort((a, b) => a.km - b.km);
  }
  const masCercano = (p, lista) => {
    let m = { d: Infinity, s: null };
    for (const s of lista) { const d = GEO.km(p, [s.lat, s.lon]); if (d < m.d) m = { d, s }; }
    return m;
  };
  const COPEC = (CTX.copec || []).map((c) => {
    const p = [c.lat, c.lon];
    const cualquiera = masCercano(p, S);
    const dc = masCercano(p, DC), dcv = masCercano(p, DCV), dcc = masCercano(p, DCC);
    let ruta = null, kmRuta = null;
    for (const R of RUTAS) { const pr = GEO.proyectar(R.ruta, p); if (pr.d <= 1.5) { ruta = R.nombre; kmRuta = pr.km; break; } }
    // Nombre legible: en OpenStreetMap casi todas se llaman solo "Copec"
    let ciudad = null, dCiudad = Infinity;
    for (const [n, la, lo] of window.CIUDADES) { const d = GEO.km(p, [la, lo]); if (d < dCiudad) { dCiudad = d; ciudad = n; } }
    const comuna = cualquiera.d < 5 ? cualquiera.s.comuna : null;
    const generico = /^copec$/i.test((c.nombre || "").trim());
    const lugar = comuna ? comuna : dCiudad < 15 ? ciudad : `${U.num(dCiudad)} km de ${ciudad}`;
    const nombre = (generico ? "Copec " : c.nombre + ", ") + (ruta ? `${ruta.split(" (")[0]} km ${U.num(kmRuta)} (${lugar})` : lugar);
    return { ...c, nombre, conCarga: cualquiera.d <= 0.25, cerca: cualquiera.s, dc, dcv, dcc, ruta };
  });

  // ---------- Utilidades de dibujo ----------
  const punto = (s, r = 4, extra = {}) => L.circleMarker([s.lat, s.lon], { radius: r, color: "#fff", weight: 1, fillColor: OPS[s.grupo].color, fillOpacity: 0.9, ...extra }).bindPopup(() => M.ficha(s));
  const diamante = (fuerte) => L.divIcon({ className: "marcador-copec" + (fuerte ? " fuerte" : ""), html: "<span></span>", iconSize: [14, 14], iconAnchor: [7, 7] });
  const pt = (c, borde = "#fff", r = 6) => `<span class="pt" style="width:${r * 2}px;height:${r * 2}px;background:${c};border-color:${borde}"></span>`;
  const opsLey = () => ["voltex", "enelx", "enex", "otros"].map((k) => `<span class="it">${pt(OPS[k].color)}${k === "otros" ? "Otros" : OPS[k].nombre}</span>`).join("");
  const ir = (bounds) => { U.$("#mapa").scrollIntoView({ block: "center", behavior: "smooth" }); mapa.fitBounds(bounds.pad ? bounds.pad(0.15) : bounds, { maxZoom: 13 }); };
  const opNombre = (s) => (s.grupo === "otros" ? s.operador : OPS[s.grupo].nombre);
  const seg = (id, opciones, actual, f) => `<div class="segmentado" id="${id}">${opciones.map(([k, t]) => `<button data-k="${k}" class="${k === actual ? "on" : ""}">${t}</button>`).join("")}</div>`;
  function enlazarSeg(id, f) { U.$$(`#${id} button`).forEach((b) => b.addEventListener("click", () => f(b.dataset.k))); }

  // ---------- A. Tramos sin carga rápida ----------
  function tramos() {
    const quien = ui.tramosQuien;
    const lista = [];
    for (const R of RUTAS) {
      const pts = R.sitios.filter((x) => quien === "todos" || x.s.grupo === "voltex");
      const marcas = [{ km: 0, s: null }, ...pts, { km: R.ruta.total, s: null }];
      for (let i = 1; i < marcas.length; i++) {
        const gap = marcas[i].km - marcas[i - 1].km;
        lista.push({ R, desde: marcas[i - 1], hasta: marcas[i], gap });
      }
    }
    lista.sort((a, b) => b.gap - a.gap);
    const visibles = lista.filter((g) => g.gap >= ui.tramosMin);

    capa.clearLayers();
    for (const R of RUTAS) L.polyline(R.ruta.linea, { color: "#8a8984", weight: 3, opacity: 0.6 }).addTo(capa);
    for (const g of visibles) {
      const tr = GEO.tramo(g.R.ruta, g.desde.km, g.hasta.km);
      if (tr.length > 1) L.polyline(tr, { color: "#c23434", weight: 7, opacity: 0.85 }).bindTooltip(`${U.num(g.gap)} km sin carga rápida${quien === "voltex" ? " de Voltex" : ""}`, { sticky: true }).addTo(capa);
      g.linea = tr;
    }
    const enRuta = new Set(RUTAS.flatMap((R) => R.sitios.map((x) => x.s.id_sec)));
    DC.filter((s) => enRuta.has(s.id_sec) && (quien === "todos" || s.grupo === "voltex")).forEach((s) => punto(s, 5).addTo(capa));

    M.leyenda(`<span class="it"><span class="linea-l" style="border-color:#8a8984"></span>Carretera</span><span class="it"><span class="linea-l" style="border-color:#c23434"></span>Tramo sin carga rápida</span>${opsLey()}`);
    const nombre = (m, R, fin) => (m.s ? `${U.esc(m.s.comuna)} (${U.esc(opNombre(m.s))})` : fin ? "fin de la ruta" : "inicio de la ruta");
    const r5s = lista.filter((g) => g.R.k === "r5s")[0], r5n = lista.filter((g) => g.R.k === "r5n")[0];
    U.$("#o-contenido").innerHTML = `
      <p>Recorre las carreteras principales y mide cuántos km hay entre un cargador rápido (DC) y el siguiente, a menos de 3 km de la ruta. Los tramos largos son donde un auto eléctrico tiene que planificar más y donde una estación nueva tendría menos competencia.</p>
      <h3 class="sub">Contar cargadores de</h3>
      ${seg("o-quien", [["todos", "Todos los operadores"], ["voltex", "Solo Copec Voltex"]], quien)}
      <label class="bloque">Marcar tramos de más de <strong>${ui.tramosMin} km</strong><input type="range" id="o-min" min="40" max="300" step="10" value="${ui.tramosMin}"></label>
      <div class="kpis">
        <div class="kpi"><div class="t">Tramo más largo, Ruta 5 Sur</div><div class="v">${U.num(r5s?.gap)} km</div><div class="s">${r5s ? `${nombre(r5s.desde)} a ${nombre(r5s.hasta, null, true)}` : ""}</div></div>
        <div class="kpi"><div class="t">Tramo más largo, Ruta 5 Norte</div><div class="v">${U.num(r5n?.gap)} km</div><div class="s">${r5n ? `${nombre(r5n.desde)} a ${nombre(r5n.hasta, null, true)}` : ""}</div></div>
      </div>
      <h3 class="sub">${visibles.length} tramos de más de ${ui.tramosMin} km</h3>
      <ul class="lista-op">${visibles.slice(0, 25).map((g, i) => `<li><span class="cifra">${U.num(g.gap)} km</span><button type="button" class="ir" data-i="${i}">${U.esc(g.R.nombre)}</button><br><span class="nota">Entre ${nombre(g.desde)} y ${nombre(g.hasta, null, true)} · km ${U.num(g.desde.km)} a ${U.num(g.hasta.km)}</span></li>`).join("")}</ul>
      <p class="nota">Trazado: ${U.esc(CTX.meta?.rutas || "")}. Cargadores: SEC.</p>`;
    enlazarSeg("o-quien", (k) => { ui.tramosQuien = k; tramos(); });
    U.$("#o-min").addEventListener("change", (e) => { ui.tramosMin = Number(e.target.value); tramos(); });
    U.$("#o-min").addEventListener("input", (e) => { e.target.previousElementSibling.textContent = e.target.value + " km"; });
    U.$$("#o-contenido .ir").forEach((b) => b.addEventListener("click", () => { const g = visibles[Number(b.dataset.i)]; if (g.linea?.length > 1) ir(L.latLngBounds(g.linea)); }));
    if (!capa._ajustado) { mapa.fitBounds(L.latLngBounds([-41.6, -74], [-18.3, -68.5])); capa._ajustado = true; }
  }

  // ---------- B. Donde solo está la competencia ----------
  function competencia() {
    const R = ui.compRadio;
    // Comunas con carga pública y sin ningún sitio Voltex
    const porComuna = {};
    for (const s of S) {
      const k = s.comuna || "Sin comuna";
      const c = (porComuna[k] ??= { comuna: k, region: s.region, v: 0, otros: 0, cargOtros: 0, dcOtros: 0, sitios: [] });
      if (s.grupo === "voltex") c.v++; else { c.otros++; c.cargOtros += s.cargadores; c.dcOtros += s.conectores_dc > 0 ? 1 : 0; }
      c.sitios.push(s);
    }
    const comunas = Object.values(porComuna).filter((c) => c.v === 0 && c.otros > 0).sort((a, b) => b.dcOtros - a.dcOtros || b.cargOtros - a.cargOtros);
    // Rápidos de la competencia sin un Voltex rápido cerca
    const solos = DCC.map((s) => ({ s, v: masCercano([s.lat, s.lon], DCV) })).filter((x) => x.v.d > R).sort((a, b) => b.s.potencia_max_kw - a.s.potencia_max_kw || b.v.d - a.v.d);

    capa.clearLayers();
    DCV.forEach((s) => punto(s, 4, { fillOpacity: 0.6 }).addTo(capa));
    solos.forEach((x) => punto(x.s, 7, { color: "#15140f", weight: 2 }).addTo(capa));

    M.leyenda(`${opsLey()}<span class="it">${pt("#eb6834", "#15140f", 7)}Borde negro: rápido de la competencia sin Voltex cerca</span>`);
    const porOp = {};
    solos.forEach((x) => (porOp[opNombre(x.s)] = (porOp[opNombre(x.s)] || 0) + 1));
    U.$("#o-contenido").innerHTML = `
      <p>Lugares donde la competencia ya tiene clientes y Voltex no está. Son los candidatos más directos para competir: la demanda existe.</p>
      <label class="bloque">Sin un Voltex rápido a menos de <strong>${R} km</strong><input type="range" id="o-radio" min="1" max="30" step="1" value="${R}"></label>
      <div class="kpis">
        <div class="kpi"><div class="t">Cargadores rápidos de la competencia sin Voltex rápido cerca</div><div class="v">${solos.length} de ${DCC.length}</div><div class="s">${Object.entries(porOp).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${U.esc(k)} ${n}`).join(" · ")}</div></div>
        <div class="kpi"><div class="t">Comunas con carga pública y sin ningún Voltex</div><div class="v">${comunas.length}</div><div class="s">de ${Object.keys(porComuna).length} comunas con carga</div></div>
      </div>
      <h3 class="sub">Rápidos de la competencia sin Voltex rápido a ${R} km</h3>
      <ul class="lista-op">${solos.slice(0, 15).map((x, i) => `<li><span class="cifra">${U.num(x.s.potencia_max_kw)} kW</span><button type="button" class="ir" data-s="${x.s.id_sec}">${U.esc(x.s.nombre)}</button><br><span class="nota">${U.esc(x.s.comuna)} · ${U.esc(opNombre(x.s))} · Voltex rápido más cercano a ${U.num(x.v.d, 1)} km</span></li>`).join("")}</ul>
      <h3 class="sub">Comunas sin Voltex, por carga rápida de la competencia</h3>
      <ul class="lista-op">${comunas.slice(0, 15).map((c, i) => `<li><span class="cifra">${c.otros} ${c.otros === 1 ? "sitio" : "sitios"}</span><button type="button" class="ir" data-c="${i}">${U.esc(c.comuna)}</button><br><span class="nota">${U.esc(c.region || "")} · ${c.dcOtros} con carga rápida · ${c.cargOtros} cargadores · ${[...new Set(c.sitios.map(opNombre))].join(", ")}</span></li>`).join("")}</ul>
      <p class="nota">En el mapa: con borde negro, los rápidos de la competencia sin Voltex cerca; en violeta tenue, los rápidos de Voltex.</p>`;
    U.$("#o-radio").addEventListener("change", (e) => { ui.compRadio = Number(e.target.value); competencia(); });
    U.$("#o-radio").addEventListener("input", (e) => { e.target.previousElementSibling.textContent = e.target.value + " km"; });
    U.$$("#o-contenido .ir[data-s]").forEach((b) => b.addEventListener("click", () => { const s = window.SITIOS.find((x) => x.id_sec === Number(b.dataset.s)); ir(L.latLngBounds([[s.lat, s.lon]])); setTimeout(() => mapa.setView([s.lat, s.lon], 13), 50); }));
    U.$$("#o-contenido .ir[data-c]").forEach((b) => b.addEventListener("click", () => { const c = comunas[Number(b.dataset.c)]; ir(L.latLngBounds(c.sitios.map((s) => [s.lat, s.lon]))); }));
  }

  // ---------- C. Estaciones Copec candidatas ----------
  function copec() {
    if (!COPEC.length) { U.$("#o-contenido").innerHTML = `<p class="nota">No hay datos de estaciones. Corre <code>node scripts/actualizar_contexto.mjs</code>.</p>`; capa.clearLayers(); return; }
    const min = ui.copecMin;
    const sin = COPEC.filter((c) => !c.conCarga);
    const carretera = sin.filter((c) => c.ruta && c.dc.d >= min).sort((a, b) => b.dc.d - a.dc.d);
    const ciudad = sin.filter((c) => !c.ruta && c.dcc.d <= 3 && c.dcv.d > 3).sort((a, b) => a.dcc.d - b.dcc.d);

    capa.clearLayers();
    DC.forEach((s) => punto(s, 3.5, { fillOpacity: 0.55 }).addTo(capa));
    const popup = (c, motivo) => `<div class="ficha"><h4>${U.esc(c.nombre)}</h4><span class="op">Estación Copec (OpenStreetMap)</span>
      <div class="con-auto">${motivo}</div><dl>
      <dt>Ruta</dt><dd>${U.esc(c.ruta || "Ciudad")}</dd>
      <dt>Carga rápida más cercana</dt><dd>${U.num(c.dc.d, 1)} km (${U.esc(c.dc.s?.nombre || "")})</dd>
      <dt>Voltex rápido más cercano</dt><dd>${U.num(c.dcv.d, 1)} km</dd></dl>
      <div class="botones"><a href="https://www.google.com/maps/search/?api=1&query=${c.lat},${c.lon}" target="_blank" rel="noopener">Google Maps</a></div></div>`;
    carretera.forEach((c) => L.marker([c.lat, c.lon], { icon: diamante(true), zIndexOffset: 500 }).bindPopup(popup(c, `En carretera, a ${U.num(c.dc.d)} km de la carga rápida más cercana.`)).addTo(capa));
    ciudad.forEach((c) => L.marker([c.lat, c.lon], { icon: diamante(false), zIndexOffset: 400 }).bindPopup(popup(c, `En ciudad: hay un rápido de la competencia a ${U.num(c.dcc.d, 1)} km y ningún Voltex rápido a menos de 3 km.`)).addTo(capa));

    M.leyenda(`<span class="it"><span class="rombo fuerte"></span>Copec en carretera, lejos de carga rápida</span><span class="it"><span class="rombo"></span>Copec en ciudad, con competencia cerca</span>${opsLey()}`);
    const conCarga = COPEC.length - sin.length;
    U.$("#o-contenido").innerHTML = `
      <p>Las estaciones Copec son la red natural de Voltex: ya tienen terreno, empalme eléctrico y tráfico. Aquí van las que no tienen ningún cargador público a menos de 250 m.</p>
      <div class="kpis">
        <div class="kpi"><div class="t">Estaciones Copec en OpenStreetMap</div><div class="v">${U.num(COPEC.length)}</div><div class="s">${U.num(conCarga)} con un cargador público a menos de 250 m (${U.pct(conCarga / COPEC.length)})</div></div>
        <div class="kpi"><div class="t">Candidatas</div><div class="v">${carretera.length + ciudad.length}</div><div class="s">${carretera.length} en carretera · ${ciudad.length} en ciudad</div></div>
      </div>
      <label class="bloque">En carretera: a más de <strong>${min} km</strong> de cualquier carga rápida<input type="range" id="o-copec" min="10" max="150" step="5" value="${min}"></label>
      <h3 class="sub">En carretera, lejos de la carga rápida</h3>
      <ul class="lista-op">${carretera.slice(0, 15).map((c, i) => `<li><span class="cifra">${U.num(c.dc.d)} km</span><button type="button" class="ir" data-t="r" data-i="${i}">${U.esc(c.nombre)}</button><br><span class="nota">${U.esc(c.ruta)} · rápido más cercano: ${U.esc(c.dc.s?.comuna || "")}</span></li>`).join("") || "<li class='nota'>Ninguna con este umbral.</li>"}</ul>
      <h3 class="sub">En ciudad, con un rápido de la competencia cerca y sin Voltex</h3>
      <ul class="lista-op">${ciudad.slice(0, 15).map((c, i) => `<li><span class="cifra">${U.num(c.dcc.d, 1)} km</span><button type="button" class="ir" data-t="c" data-i="${i}">${U.esc(c.nombre)}</button><br><span class="nota">Competencia: ${U.esc(c.dcc.s?.nombre || "")} (${U.esc(c.dcc.s ? opNombre(c.dcc.s) : "")})</span></li>`).join("") || "<li class='nota'>Ninguna.</li>"}</ul>
      <p class="nota">Rombo rojo: carretera. Rombo negro: ciudad. ${U.esc(CTX.meta?.copec || "")}</p>`;
    U.$("#o-copec").addEventListener("change", (e) => { ui.copecMin = Number(e.target.value); copec(); });
    U.$("#o-copec").addEventListener("input", (e) => { e.target.previousElementSibling.textContent = e.target.value + " km"; });
    U.$$("#o-contenido .ir").forEach((b) => b.addEventListener("click", () => {
      const c = (b.dataset.t === "r" ? carretera : ciudad)[Number(b.dataset.i)];
      U.$("#mapa").scrollIntoView({ block: "center", behavior: "smooth" });
      mapa.setView([c.lat, c.lon], 12);
    }));
    if (!capa._copecAjustado) { mapa.fitBounds(L.latLngBounds([-41.6, -74], [-18.3, -68.5])); capa._copecAjustado = true; }
  }

  // ---------- Vistas ----------
  const VISTAS = { tramos, comp: competencia, copec };
  function setVista(v) {
    vista = v;
    U.$$("#o-vista button").forEach((b) => b.classList.toggle("on", b.dataset.v === v));
    VISTAS[v]();
  }
  U.$$("#o-vista button").forEach((b) => b.addEventListener("click", () => setVista(b.dataset.v)));
  M.registrarModo("oport", () => { capa.addTo(mapa); setVista(vista); }, () => mapa.removeLayer(capa));
  window.OPORT = { COPEC, RUTAS };
})();
