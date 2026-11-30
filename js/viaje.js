// Mapa, modo "Planificar viaje": paradas de carga reales para tu auto entre dos ciudades.

(function () {
  const M = window.MAPA;
  const mapa = M.mapa;
  const capa = L.layerGroup();
  const CIU = window.CIUDADES;
  let ultimo = null;

  // ---------- Controles ----------
  const opts = CIU.map(([n], i) => `<option value="${i}">${n}</option>`).join("");
  U.$("#v-origen").innerHTML = opts; U.$("#v-destino").innerHTML = opts;
  U.$("#v-origen").value = CIU.findIndex((c) => c[0] === "Santiago");
  U.$("#v-destino").value = CIU.findIndex((c) => c[0] === "Puerto Montt");
  const sliders = { "v-salida": "%", "v-hasta": "%", "v-min": "%", "v-extra": "%" };
  for (const id of Object.keys(sliders)) {
    const el = U.$("#" + id), txt = U.$("#" + id + "-txt");
    const f = () => (txt.textContent = (id === "v-extra" ? "+" : "") + el.value + "%");
    el.addEventListener("input", f); f();
  }

  function autoMini() {
    const a = window.MIAUTO.get(), f = window.MIAUTO.ficha(a.id);
    const rango = (a.bat / a.cons) * 100;
    U.$("#v-auto").innerHTML = `${f?.foto && !a.manual ? `<img src="${f.foto.img}" alt="">` : ""}<div><strong>${U.esc(a.nombre)}</strong>${U.num(a.bat, 1)} kWh · ${U.num(rango)} km de autonomía · DC ${a.dc ? U.num(a.dc) + " kW" : "no"}</div><button type="button" id="v-cambiar">Cambiar</button>`;
    U.$("#v-cambiar").onclick = () => window.mostrarTab("auto");
  }

  // ---------- Ruta ----------
  async function rutaOSRM(o, d) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 12000);
    try {
      const u = `https://router.project-osrm.org/route/v1/driving/${o[2]},${o[1]};${d[2]},${d[1]}?overview=full&geometries=geojson`;
      const r = await fetch(u, { signal: ctrl.signal });
      if (!r.ok) throw new Error("OSRM " + r.status);
      const j = await r.json();
      const rt = j.routes[0];
      // Reducir puntos (cada ~0,5 km)
      const linea = [];
      for (const [lon, lat] of rt.geometry.coordinates) {
        const p = [lat, lon];
        if (!linea.length || GEO.km(linea.at(-1), p) > 0.5) linea.push(p);
      }
      return { linea, km: rt.distance / 1000, horas: rt.duration / 3600, fuente: "OSRM" };
    } finally { clearTimeout(t); }
  }
  function rutaGuardada(o, d) {
    const R = window.CONTEXTO?.rutas;
    if (!R) return null;
    const ruta = GEO.preparar([...R.r5n.linea, ...R.r5s.linea.slice(1)]);
    const po = GEO.proyectar(ruta, [o[1], o[2]]), pd = GEO.proyectar(ruta, [d[1], d[2]]);
    if (po.d > 30 || pd.d > 30) return null;
    let linea = GEO.tramo(ruta, Math.min(po.km, pd.km), Math.max(po.km, pd.km));
    if (po.km > pd.km) linea = linea.reverse();
    const km = Math.abs(pd.km - po.km);
    return { linea, km, horas: km / 85, fuente: "guardada" };
  }

  // ---------- Cálculo ----------
  function planificar(rutaRaw, p) {
    const a = window.MIAUTO.get();
    const ruta = GEO.preparar(rutaRaw.linea);
    const total = ruta.total;
    const consEf = a.cons * (1 + p.extra / 100);
    const pctPorKm = consEf / a.bat; // % de batería por km
    const usaDC = a.dc > 0 && a.dc_con;

    // Cargadores compatibles a menos de 3 km de la ruta
    const lats = ruta.linea.map((x) => x[0]), lons = ruta.linea.map((x) => x[1]);
    const caja = [Math.min(...lats) - 0.05, Math.max(...lats) + 0.05, Math.min(...lons) - 0.05, Math.max(...lons) + 0.05];
    const medianaOp = {};
    const cand = [];
    for (const s of window.SITIOS) {
      if (s.hub || s.cat === "pend") continue;
      if (s.lat < caja[0] || s.lat > caja[1] || s.lon < caja[2] || s.lon > caja[3]) continue;
      const e = window.MIAUTO.enSitio(a, s);
      if (!e || (usaDC && e.tipo !== "DC")) continue;
      const pr = GEO.proyectar(ruta, [s.lat, s.lon]);
      if (pr.d > 3) continue;
      let precio = e.precio;
      let precioSup = false;
      if (precio == null) {
        medianaOp[s.grupo] ??= U.mediana(window.SITIOS.filter((x) => x.grupo === s.grupo && x.velocidad !== "lenta").map((x) => x.precio_max)) || 450;
        precio = medianaOp[s.grupo]; precioSup = true;
      }
      const kwEf = e.tipo === "DC" ? Math.min(e.kw * 0.95, a.dc * window.MIAUTO.sup.factorDC) : Math.min(e.kw, a.ac);
      cand.push({ s, km: pr.km, d: pr.d, e: { ...e, precio }, precioSup, kwEf });
    }
    cand.sort((x, y) => x.km - y.km);

    const paradas = [];
    let pos = 0, soc = p.salida, falla = null, avisoVoltex = false;
    for (let vuelta = 0; vuelta < 40; vuelta++) {
      const alcance = pos + (soc - p.min) / pctPorKm;
      if (alcance >= total) break;
      // Solo sirven paradas al alcance donde de verdad se carga algo (llegar bajo "cargo hasta")
      let ok = cand.filter((c) => c.km > pos + 2 && c.km <= alcance && soc - (c.km - pos) * pctPorKm < p.hasta - 5);
      if (!ok.length) {
        const sig = cand.find((c) => c.km > alcance);
        falla = { desde: pos, hasta: sig ? sig.km : total, alcance, sig };
        break;
      }
      // Ventana: la segunda mitad del alcance (no parar demasiado pronto)
      const ventana = (lista) => { const w = lista.filter((c) => c.km >= pos + 0.5 * (alcance - pos)); return w.length ? w : lista; };
      const masRapido = (lista) => lista.reduce((m, c) => (c.kwEf > m.kwEf + 0.5 || (Math.abs(c.kwEf - m.kwEf) <= 0.5 && c.km > m.km) ? c : m), lista[0]);
      let elegido;
      if (p.pref === "voltex") {
        const v = ok.filter((c) => c.s.grupo === "voltex");
        if (v.length) elegido = masRapido(ventana(v)); else { elegido = masRapido(ventana(ok)); avisoVoltex = true; }
      } else if (p.pref === "paradas") elegido = ok.at(-1);
      else elegido = masRapido(ventana(ok));

      const llegada = soc - (elegido.km - pos) * pctPorKm;
      const necesario = (total - elegido.km) * pctPorKm + p.min + 3;
      const objetivo = Math.min(p.hasta, Math.max(necesario, llegada + 5));
      const c = window.MIAUTO.carga(a, { kw: elegido.e.kw, tipo: elegido.e.tipo, precio: elegido.e.precio, desde: llegada, hasta: objetivo });
      paradas.push({ ...elegido, llegada, objetivo, c });
      pos = elegido.km; soc = objetivo;
    }
    const llegadaFinal = falla ? null : soc - (total - pos) * pctPorKm;
    return { ruta, total, paradas, falla, llegadaFinal, cand, avisoVoltex, consEf, horasManejo: rutaRaw.horas * (total / rutaRaw.km || 1) };
  }

  // ---------- Dibujo ----------
  const icono = (txt, cls = "") => L.divIcon({ className: "marcador-parada " + cls, html: txt, iconSize: [28, 28], iconAnchor: [14, 14] });
  function dibujar(r, o, d) {
    capa.clearLayers();
    L.polyline(r.ruta.linea, { color: "#15140f", weight: 4, opacity: 0.85 }).addTo(capa);
    if (r.falla) {
      const tramo = GEO.tramo(r.ruta, r.falla.alcance, r.falla.hasta);
      if (tramo.length > 1) L.polyline(tramo, { color: "#c23434", weight: 7, opacity: 0.9 }).addTo(capa);
    }
    for (const c of r.cand) {
      L.circleMarker([c.s.lat, c.s.lon], { radius: 4, color: "#fff", weight: 1, fillColor: window.OPERADORES[c.s.grupo].color, fillOpacity: 0.85 })
        .bindPopup(() => M.ficha(c.s)).addTo(capa);
    }
    L.marker([o[1], o[2]], { icon: icono("A", "ini") }).bindTooltip(o[0]).addTo(capa);
    L.marker([d[1], d[2]], { icon: icono("B", "fin") }).bindTooltip(d[0]).addTo(capa);
    r.paradas.forEach((p, i) => {
      p.marker = L.marker([p.s.lat, p.s.lon], { icon: icono(String(i + 1)), zIndexOffset: 1000 }).bindPopup(() => M.ficha(p.s)).addTo(capa);
    });
    mapa.fitBounds(L.latLngBounds(r.ruta.linea).pad(0.06));
    const ptl = (c) => `<span class="pt" style="width:10px;height:10px;background:${c}"></span>`;
    M.leyenda(`<span class="it"><span class="linea-l" style="border-color:#15140f"></span>Ruta</span><span class="it"><span class="pt" style="width:16px;height:16px;background:#15140f"></span>Parada sugerida</span>` + ["voltex", "enelx", "enex", "otros"].map((k) => `<span class="it">${ptl(window.OPERADORES[k].color)}${k === "otros" ? "Otros" : window.OPERADORES[k].nombre} compatibles</span>`).join("") + (r.falla ? `<span class="it"><span class="linea-l" style="border-color:#c23434"></span>Tramo sin carga posible</span>` : ""));
  }

  function mostrar(r, o, d, fuente, p) {
    const a = window.MIAUTO.get();
    const horasCarga = U.suma(r.paradas, (x) => x.c.horas);
    const costo = U.suma(r.paradas, (x) => x.c.costo);
    const bencina = r.total * window.SUP.rend_bencina.v / 100 * window.SUP.bencina93.v;
    const kpi = (t, v, s = "") => `<div class="kpi"><div class="t">${t}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
    let h = "";
    if (r.falla) {
      const gap = r.falla.hasta - r.falla.desde;
      h += `<div class="alerta"><strong>Con estos supuestos no llegas.</strong> Desde el km ${U.num(r.falla.desde)} tu auto alcanza unos ${U.num(r.falla.alcance - r.falla.desde)} km, pero el siguiente cargador compatible está ${r.falla.sig ? `en el km ${U.num(r.falla.hasta)} (${U.esc(r.falla.sig.s.nombre)}, ${U.esc(r.falla.sig.s.comuna)})` : "más allá del destino"}: ${U.num(gap)} km sin carga posible. Prueba salir con más carga o bajar el mínimo. Ojo: solo se cuentan cargadores a menos de 3 km de la ruta; puede haber alguno en una ciudad cercana fuera del camino. El tramo va en rojo en el mapa.</div>`;
    }
    h += `<div class="resumen-viaje">
      ${kpi("Distancia", `${U.num(r.total)} km`, fuente === "OSRM" ? "ruta por carretera" : "trazado guardado de la Ruta 5")}
      ${kpi("Paradas para cargar", r.paradas.length, r.paradas.length ? `${U.horas(horasCarga)} cargando` : "llegas sin cargar")}
      ${kpi("Tiempo total", U.horas(r.horasManejo + horasCarga), `${U.horas(r.horasManejo)} manejando`)}
      ${kpi("Gasto en carga", U.pesos(costo), `en bencina serían unos ${U.pesos(bencina)}`)}
    </div>`;
    if (r.avisoVoltex) h += `<p class="nota">En algún tramo no había un Voltex compatible al alcance y se usó otro operador.</p>`;
    h += `<ol class="itinerario"><li><span class="marca-n ini">A</span><strong>${U.esc(o[0])}</strong>Sales con ${p.salida}% de batería.</li>`;
    r.paradas.forEach((x, i) => {
      const op = x.s.grupo === "otros" ? x.s.operador : window.OPERADORES[x.s.grupo].nombre;
      h += `<li><span class="marca-n">${i + 1}</span><button type="button" data-i="${i}">${U.esc(x.s.nombre)}</button>
        <span class="nota">km ${U.num(x.km)} · ${U.esc(x.s.comuna)} · ${U.esc(op)} · ${U.num(x.s.potencia_max_kw)} kW</span><br>
        Llegas con ${U.num(x.llegada)}% y cargas hasta ${U.num(x.objetivo)}%: <strong>${U.horas(x.c.horas)}</strong> y <strong>${U.pesos(x.c.costo)}</strong>${x.precioSup ? " (precio no informado: se usa el típico del operador)" : ""}. Recibe ${U.num(x.c.kwEf)} kW, limita ${x.c.limita}.</li>`;
    });
    if (!r.falla) h += `<li><span class="marca-n fin">B</span><strong>${U.esc(d[0])}</strong>Llegas con ${U.num(r.llegadaFinal)}% de batería.</li>`;
    h += `</ol><p class="nota">Supuestos: consumo de tu auto ${U.num(a.cons, 1)} kWh/100 km más ${p.extra}% en carretera ${U.sup("Supuesto: a 100-120 km/h se gasta más que en el ciclo de homologación.")}; cargadores a menos de 3 km de la ruta; precios informados a la SEC. Sobre 80% la carga DC es más lenta de lo que se calcula aquí. Bencina: ${window.SUP.rend_bencina.v} L/100 km a ${U.pesos(window.SUP.bencina93.v)}.</p>`;
    U.$("#v-resultado").innerHTML = h;
    U.$$("#v-resultado .itinerario button").forEach((b) => b.addEventListener("click", () => {
      const x = r.paradas[Number(b.dataset.i)];
      U.$("#mapa").scrollIntoView({ block: "center", behavior: "smooth" });
      mapa.setView([x.s.lat, x.s.lon], 13);
      setTimeout(() => x.marker.openPopup(), 300);
    }));
  }

  async function calcular() {
    const o = CIU[Number(U.$("#v-origen").value)], d = CIU[Number(U.$("#v-destino").value)];
    if (o === d) { U.$("#v-resultado").innerHTML = `<p class="nota">Elige dos ciudades distintas.</p>`; return; }
    const p = { salida: U.val("v-salida"), hasta: U.val("v-hasta"), min: U.val("v-min"), extra: U.val("v-extra"), pref: U.$("#v-pref").value };
    if (p.hasta <= p.min + 10) { U.$("#v-resultado").innerHTML = `<p class="nota">"Cargo hasta" tiene que ser bastante mayor que "nunca bajar de".</p>`; return; }
    U.$("#v-resultado").innerHTML = `<p class="nota">Calculando la ruta...</p>`;
    let ruta = null;
    try { ruta = await rutaOSRM(o, d); } catch { ruta = rutaGuardada(o, d); }
    if (!ruta) { U.$("#v-resultado").innerHTML = `<div class="alerta">No se pudo calcular la ruta (el servidor de rutas no respondió y el trayecto no está sobre la Ruta 5 guardada). Revisa la conexión e intenta de nuevo.</div>`; return; }
    const r = planificar(ruta, p);
    ultimo = { r, o, d, fuente: ruta.fuente, p };
    dibujar(r, o, d);
    mostrar(r, o, d, ruta.fuente, p);
  }

  U.$("#v-calcular").addEventListener("click", calcular);
  M.registrarModo("viaje", () => { capa.addTo(mapa); autoMini(); if (!ultimo) calcular(); else dibujar(ultimo.r, ultimo.o, ultimo.d); }, () => mapa.removeLayer(capa));
  window.MIAUTO.on(() => { autoMini(); if (M.modo() === "viaje") calcular(); else ultimo = null; });
  autoMini();
  window.VIAJE = { calcular, planificar };
})();
