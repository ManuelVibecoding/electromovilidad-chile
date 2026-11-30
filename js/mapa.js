// Mapa: base, modo Explorar (preguntas rápidas, colores, filtros) y ficha de cada punto.
// Los modos Viaje y Oportunidades viven en viaje.js y oportunidades.js.

(function () {
  const S = window.SITIOS;
  const OPS = window.OPERADORES;
  const PRECIO_TOPE = 500;

  const estadoInicial = () => ({
    ops: new Set(Object.keys(OPS)), soloUno: false, cats: new Set(Object.keys(window.CAT_VOLTEX)),
    vel: new Set(Object.keys(window.VEL)), kwMin: 0, kwMax: 500, con: new Set(), region: "", buscar: "", lugar: "",
    est: new Set(), precioMax: PRECIO_TOPE, sinPrecio: true, solo24: false, compat: false,
  });
  const estado = estadoInicial();
  let colorModo = "operador";
  let preguntaActiva = "todo";

  const norm = (t) => (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function pasa(s, e = estado) {
    if (!e.ops.has(s.grupo)) return false;
    if (s.grupo === "voltex" && !e.cats.has(s.cat)) return false;
    if (!e.vel.has(s.velocidad)) return false;
    if (s.potencia_max_kw < e.kwMin || s.potencia_max_kw > e.kwMax) return false;
    if (e.con.size && !s.conectores.some((c) => e.con.has(c))) return false;
    if (e.region && s.region !== e.region) return false;
    if (e.lugar && s.lugar !== e.lugar) return false;
    if (e.buscar && !norm(`${s.nombre} ${s.comuna} ${s.direccion || ""}`).includes(norm(e.buscar))) return false;
    if (e.est.size && !Object.keys(s.estado || {}).some((k) => e.est.has(k) && s.estado[k] > 0)) return false;
    if (s.precio_min == null) { if (!e.sinPrecio) return false; }
    else if (e.precioMax < PRECIO_TOPE && s.precio_min > e.precioMax) return false;
    if (e.solo24 && !s.es24) return false;
    if (e.compat && !window.MIAUTO.enSitio(window.MIAUTO.get(), s)) return false;
    return true;
  }

  // ---------- Mapa base ----------
  const mapa = L.map("mapa", { preferCanvas: true, zoomControl: true });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · Datos: SEC',
  }).addTo(mapa);
  const renderer = L.canvas({ padding: 0.3 });
  const BOUNDS_CHILE = L.latLngBounds([-55.2, -75.8], [-17.4, -66.4]);
  const movil = () => window.matchMedia("(max-width: 899px)").matches;
  if (movil()) mapa.setView([-33.45, -70.62], 10); else mapa.fitBounds(BOUNDS_CHILE);
  document.querySelector('[data-zoom="stgo"]').onclick = () => mapa.setView([-33.45, -70.62], 11);
  document.querySelector('[data-zoom="chile"]').onclick = () => mapa.fitBounds(BOUNDS_CHILE);

  // ---------- Colores ----------
  const RADIO = { lenta: 4.5, rapida: 6.5, ultra_rapida: 8.5 };
  const COLOR_ESTADO = { disponible: "#0ca30c", ocupado: "#eda100", no_disponible: "#8a8984", fuera_de_linea: "#d03b3b" };
  const RAMPA = ["#cde2fb", "#9ec5f4", "#6da7ec", "#3987e5", "#256abf", "#184f95", "#0d366b"];
  let costos = new Map(), rangoCosto = [0, 1];

  function calcularCostos() {
    const a = window.MIAUTO.get();
    costos = new Map();
    for (const s of S) {
      const e = window.MIAUTO.enSitio(a, s);
      if (!e) continue;
      const c = window.MIAUTO.carga(a, { ...e, precio: e.precio });
      if (c) costos.set(s.id_sec, { ...c, tipo: e.tipo });
    }
    const vals = [...costos.values()].map((c) => c.costo).filter(Number.isFinite).sort((x, y) => x - y);
    rangoCosto = vals.length ? [vals[Math.floor(vals.length * 0.03)], vals[Math.floor(vals.length * 0.97)]] : [0, 1];
  }
  function colorCosto(v) {
    const t = Math.max(0, Math.min(0.9999, (v - rangoCosto[0]) / (rangoCosto[1] - rangoCosto[0] || 1)));
    return RAMPA[Math.floor(t * RAMPA.length)];
  }
  function estadoDominante(s) {
    const e = s.estado || {};
    for (const k of ["disponible", "ocupado", "no_disponible", "fuera_de_linea"]) if (e[k] > 0) return k;
    return null;
  }

  function estilo(s) {
    if (colorModo === "costo") {
      const c = costos.get(s.id_sec);
      if (!c || !Number.isFinite(c.costo)) return { radius: 3, color: "#fff", weight: 0.5, fillColor: "#c9c7c0", fillOpacity: 0.7 };
      const r = c.kwEf >= 100 ? 9 : c.kwEf >= 40 ? 7 : 5;
      return { radius: r, color: "#fff", weight: 1, fillColor: colorCosto(c.costo), fillOpacity: 0.95, dashArray: null };
    }
    if (colorModo === "estado") {
      const k = estadoDominante(s);
      return { radius: RADIO[s.velocidad] - 0.5, color: "#fff", weight: 1, fillColor: k ? COLOR_ESTADO[k] : "#c9c7c0", fillOpacity: 0.9, dashArray: null };
    }
    const c = OPS[s.grupo].color;
    if (s.hub) return { radius: 11, color: c, weight: 2.5, fillColor: c, fillOpacity: 0.15, dashArray: "4 3" };
    if (s.cat === "pend") return { radius: 5, color: c, weight: 2, fillColor: "#ffffff", fillOpacity: 1, dashArray: null };
    return {
      radius: RADIO[s.velocidad], color: s.velocidad === "ultra_rapida" ? "#15140f" : "#ffffff",
      weight: s.velocidad === "ultra_rapida" ? 1.5 : 1, fillColor: c, fillOpacity: 0.9, dashArray: null,
    };
  }

  const marcadores = new Map();
  const orden = { lenta: 0, rapida: 1, ultra_rapida: 2 };
  [...S].sort((a, b) => orden[a.velocidad] - orden[b.velocidad]).forEach((s) => {
    const m = L.circleMarker([s.lat, s.lon], { ...estilo(s), renderer });
    m.bindPopup(() => ficha(s), { maxWidth: 330, autoPanPadding: [20, 80] });
    marcadores.set(s.id_sec, { m, s });
  });
  const capa = L.layerGroup().addTo(mapa);

  // ---------- Ficha ----------
  function precioTxt(s) {
    if (s.precio_min == null) return "No informado";
    return s.precio_min === s.precio_max ? `${U.pesos(s.precio_min)} por kWh` : `${U.pesos(s.precio_min)} a ${U.pesos(s.precio_max)} por kWh`;
  }
  function estadoHtml(s) {
    const t = s.total_estado;
    if (!t) return "No informado";
    const partes = Object.entries(s.estado).filter(([, n]) => n > 0);
    const barra = partes.map(([k, n]) => `<span style="width:${(n / t) * 100}%;background:${COLOR_ESTADO[k] || "#999"}"></span>`).join("");
    return `${partes.map(([k, n]) => `${window.ESTADOS[k] || k}: ${n}`).join(" · ")}<div class="estado-barra">${barra}</div>`;
  }
  function conAuto(s) {
    const a = window.MIAUTO.get();
    const e = window.MIAUTO.enSitio(a, s);
    if (!e) return `<div class="con-auto">No es compatible con tu ${U.esc(a.nombre)}: aquí hay ${U.esc(s.conectores.join(", ") || "conectores no informados")}.</div>`;
    const c = window.MIAUTO.carga(a, e);
    return `<div class="con-auto"><strong>Con tu ${U.esc(a.nombre)}</strong>: llenar del 10% al 80% ${c.costo != null ? `cuesta <strong>${U.pesos(c.costo)}</strong> y ` : ""}demora <strong>${U.horas(c.horas)}</strong> (${U.num(c.kwEf, 0)} kW ${e.tipo}, limita ${c.limita}).${c.costo == null ? " Precio no informado." : ""}</div>`;
  }
  function ficha(s) {
    const op = OPS[s.grupo];
    const nombreOp = s.grupo === "otros" ? s.operador : op.nombre;
    const gm = `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lon}`;
    const wz = `https://waze.com/ul?ll=${s.lat},${s.lon}&navigate=yes`;
    const filas = [
      ["Dirección", s.direccion ? `${U.esc(s.direccion)}, ${U.esc(s.comuna)}` : `${U.esc(s.comuna)} (sin dirección en los datos)`],
      ["Cargadores", `${s.cargadores} · conectores AC ${s.conectores_ac}, DC ${s.conectores_dc}`],
      ["Tipos", U.esc(s.conectores.join(", ") || "No informado")],
      ["Potencia máx.", `${U.num(s.potencia_max_kw, s.potencia_max_kw % 1 ? 1 : 0)} kW · ${window.VEL[s.velocidad].split(" (")[0]}`],
      ["Precio", precioTxt(s)],
      ["Estado", estadoHtml(s)],
      ["Horario", s.es24 ? "24 horas" : U.esc(s.horario || "No informado")],
      ["Lugar", window.LUGARES[s.lugar] + (s.lugar_inferido ? " (deducido del nombre)" : "")],
    ];
    if (s.cat) filas.unshift(["Categoría", window.CAT_VOLTEX[s.cat]]);
    if (s.distribuidora) filas.push(["Distribuidora", U.esc(s.distribuidora)]);
    if (s.conectado_desde) filas.push(["Conectado desde", U.esc(s.conectado_desde)]);
    const inferido = s.operador_inferido_del_nombre ? `<div class="nota">Operador deducido del nombre: la SEC lo registra como "${U.esc(s.operador_informado)}".</div>` : "";
    const disp = (s.estado || {}).disponible || 0;
    const hub = s.hub ? `<div class="nota">Hub de ${s.cargadores} cargadores lentos en un mall (${disp} disponibles al descargar). No entra en los contadores ni en los promedios.</div>` : "";
    return `<div class="ficha">
      <h4>${U.esc(s.nombre)}</h4>
      <span class="op"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${op.color}"></span>${U.esc(nombreOp)}</span>
      ${inferido}${hub}${conAuto(s)}
      <dl>${filas.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>
      <div class="botones"><a href="${gm}" target="_blank" rel="noopener">Google Maps</a><a href="${wz}" target="_blank" rel="noopener">Waze</a></div>
    </div>`;
  }

  // ---------- Contadores ----------
  function contadores(lista) {
    const sinHub = lista.filter((s) => !s.hub);
    const hubs = lista.filter((s) => s.hub);
    const v = sinHub.filter((s) => s.grupo === "voltex");
    const r = sinHub.filter((s) => s.grupo !== "voltex");
    const sv = lista.filter((s) => s.grupo === "voltex").length;
    const card = (titulo, total, a, b, nota = "") => {
      const t = a + b;
      return `<div class="contador"><div class="titulo">${titulo}</div><div class="total">${U.num(total)}</div>
        <div class="split">Voltex ${U.num(a)} · resto ${U.num(b)}</div>
        <div class="barra-split" aria-hidden="true"><span style="width:${t ? (a / t) * 100 : 0}%;background:var(--voltex)"></span><span style="flex:1;background:var(--linea-fuerte)"></span></div>${nota}</div>`;
    };
    const pv = U.prom(v.map((s) => s.precio_max)), pr = U.prom(r.map((s) => s.precio_max)), pt = U.prom(sinHub.map((s) => s.precio_max));
    const hv = hubs.filter((s) => s.grupo === "voltex").length;
    const hubNota = hubs.length ? `<div class="split extra">Aparte: ${hubs.length} hubs en malls (${hv} Voltex) con ${U.num(U.suma(hubs, (s) => s.cargadores))} cargadores</div>` : "";
    U.$("#contadores").innerHTML =
      card("Sitios", lista.length, sv, lista.length - sv) +
      card("Cargadores", U.suma(sinHub, (s) => s.cargadores), U.suma(v, (s) => s.cargadores), U.suma(r, (s) => s.cargadores), hubNota) +
      card("Conectores DC", U.suma(sinHub, (s) => s.conectores_dc), U.suma(v, (s) => s.conectores_dc), U.suma(r, (s) => s.conectores_dc)) +
      `<div class="contador"><div class="titulo">Precio promedio kWh</div><div class="total">${pt ? U.pesos(pt) : "s/i"}</div>
        <div class="split">Voltex ${pv ? U.pesos(pv) : "s/i"} · resto ${pr ? U.pesos(pr) : "s/i"}</div>
        <div class="split extra">Tarifa más alta de cada sitio, sin hubs</div></div>`;
  }

  // ---------- Leyenda ----------
  function leyenda() {
    const pt = (c, r, borde = "#fff", extra = "") => `<span class="pt" style="width:${r * 2}px;height:${r * 2}px;background:${c};border-color:${borde};${extra}"></span>`;
    let h = "";
    if (colorModo === "operador") {
      h = ["voltex", "enelx", "enex", "otros", "sinop"].map((k) => `<span class="it">${pt(OPS[k].color, 6)}${k === "otros" ? "Otros" : OPS[k].nombre}</span>`).join("") +
        `<span class="it">${pt("#8a8984", 4)}Lenta</span><span class="it">${pt("#8a8984", 6)}Rápida</span><span class="it">${pt("#8a8984", 8, "#15140f", "border-width:1.5px")}Ultra</span>` +
        `<span class="it">${pt("rgba(98,80,214,.15)", 8, "#6250d6", "border:2px dashed #6250d6")}Hub</span>`;
    } else if (colorModo === "costo") {
      h = `<span class="it">${U.pesos(rangoCosto[0])}<span class="rampa" style="background:linear-gradient(90deg,${RAMPA.join(",")})"></span>${U.pesos(rangoCosto[1])}</span>
        <span class="it">${pt("#c9c7c0", 3)}No compatible o sin precio</span><span class="it">Tamaño: potencia que recibe tu auto</span>`;
    } else {
      h = Object.entries(window.ESTADOS).map(([k, t]) => `<span class="it">${pt(COLOR_ESTADO[k], 6)}${t}</span>`).join("") + `<span class="it">${pt("#c9c7c0", 6)}Sin dato</span>`;
    }
    U.$("#leyenda").innerHTML = h;
    const a = window.MIAUTO.get();
    U.$("#color-nota").innerHTML = colorModo === "costo"
      ? `Cuánto cuesta llenar tu <strong>${U.esc(a.nombre)}</strong> del 10% al 80% en cada cargador, con su precio y la potencia que tu auto acepta. <button type="button" class="link" id="cambiar-auto-mapa" style="font:inherit;background:none;border:0;color:var(--acento);text-decoration:underline;cursor:pointer;padding:0">Cambiar auto</button>`
      : colorModo === "estado" ? `Foto del momento de la descarga (${U.esc(window.META.descargado_chile || "")}): color del mejor estado del sitio.` : "";
    const b = U.$("#cambiar-auto-mapa");
    if (b) b.onclick = () => window.mostrarTab("auto");
  }

  // ---------- Aplicar ----------
  let ultimaLista = S;
  function aplicar() {
    const lista = S.filter((s) => pasa(s));
    ultimaLista = lista;
    capa.clearLayers();
    const ids = new Set(lista.map((s) => s.id_sec));
    for (const { m, s } of marcadores.values()) {
      if (!ids.has(s.id_sec)) continue;
      m.setStyle(estilo(s));
      if (m.setRadius) m.setRadius(estilo(s).radius);
      capa.addLayer(m);
    }
    contadores(lista);
    U.$("#mapa-resumen").textContent = `Mostrando ${U.num(lista.length)} de ${U.num(S.length)} sitios.`;
    const n = filtrosActivos();
    U.$("#f-n-activos").textContent = n ? n : "";
    U.$("#f-cat-wrap").style.opacity = estado.ops.has("voltex") ? 1 : 0.45;
    leyenda();
    return lista;
  }
  function filtrosActivos() {
    const ini = estadoInicial();
    let n = 0;
    for (const k of Object.keys(ini)) {
      const a = estado[k], b = ini[k];
      if (a instanceof Set ? a.size !== b.size || [...a].some((x) => !b.has(x)) : a !== b) n++;
    }
    return n;
  }

  // ---------- Preguntas rápidas ----------
  const PREGUNTAS = [
    { k: "todo", t: "Toda la red pública", f: () => {} },
    { k: "voltex_ultra", t: "Voltex ultra rápido", f: (e) => { e.ops = new Set(["voltex"]); e.vel = new Set(["ultra_rapida"]); } },
    { k: "compat", t: "Lo que me cuesta con mi auto", f: (e) => { e.compat = true; }, color: "costo" },
    { k: "barato", t: "Carga barata", sub: "bajo $350 el kWh", f: (e) => { e.precioMax = 350; e.sinPrecio = false; } },
    { k: "disp", t: "Disponible ahora", sub: "según la última descarga", f: (e) => { e.est = new Set(["disponible"]); }, color: "estado" },
    { k: "ruta", t: "Carga rápida en carretera", f: (e) => { e.lugar = "eds"; e.vel = new Set(["rapida", "ultra_rapida"]); } },
    { k: "24h", t: "Abierto 24 horas", f: (e) => { e.solo24 = true; } },
    { k: "malls", t: "Malls y tiendas", f: (e) => { e.lugar = "mall"; } },
  ];
  function pintarPreguntas() {
    U.$("#preguntas").innerHTML = PREGUNTAS.map((p) => {
      const e = estadoInicial(); p.f(e);
      const n = S.filter((s) => pasa(s, e)).length;
      return `<button type="button" class="pregunta${p.k === preguntaActiva ? " on" : ""}" data-k="${p.k}">${p.t}<small>${p.sub ? p.sub + " · " : ""}${U.num(n)} sitios</small></button>`;
    }).join("");
    U.$$("#preguntas .pregunta").forEach((b) => b.addEventListener("click", () => {
      const p = PREGUNTAS.find((x) => x.k === b.dataset.k);
      resetEstado(); p.f(estado); preguntaActiva = p.k;
      setColor(p.color || (colorModo === "costo" && p.k !== "todo" ? "costo" : "operador"), false);
      sincronizarControles(); pintarPreguntas(); pintarChips(); aplicar();
      if (p.k !== "todo") encuadrar(); else if (!movil()) mapa.fitBounds(BOUNDS_CHILE);
    }));
  }

  function setColor(c, refrescar = true) {
    colorModo = c;
    if (c === "costo") calcularCostos();
    U.$$("#color-modo button").forEach((b) => b.classList.toggle("on", b.dataset.c === c));
    if (refrescar) aplicar();
  }
  U.$$("#color-modo button").forEach((b) => b.addEventListener("click", () => setColor(b.dataset.c)));

  // ---------- Filtros ----------
  function chips(cont, items, set, onClick) {
    const el = U.$(cont);
    el.innerHTML = items.map(([k, txt, color, n]) =>
      `<label class="chip${set.has(k) ? " on" : ""}" data-k="${k}"><input type="checkbox" ${set.has(k) ? "checked" : ""}>${color ? `<span class="punto" style="background:${color}"></span>` : ""}${U.esc(txt)}${n != null ? ` <span class="n">${n}</span>` : ""}</label>`).join("");
    el.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", (ev) => { ev.preventDefault(); onClick(c.dataset.k); }));
  }
  const cuenta = (f) => S.filter(f).length;
  const tog = (set, k) => (set.has(k) ? set.delete(k) : set.add(k));
  const cambio = () => { preguntaActiva = null; pintarPreguntas(); pintarChips(); aplicar(); };

  function pintarChips() {
    chips("#f-operador", Object.entries(OPS).map(([k, o]) => [k, k === "otros" ? "Otros" : o.nombre, o.color, cuenta((s) => s.grupo === k)]), estado.ops, (k) => {
      if (estado.soloUno) estado.ops = new Set([k]); else tog(estado.ops, k); cambio();
    });
    const corto = { ultra: "Ultra rápida", rapida: "Rápida", urbano: "Urbano", destino: "Destino", hub: "Hubs", pend: "En proceso" };
    chips("#f-cat", Object.keys(window.CAT_VOLTEX).map((k) => [k, corto[k], null, cuenta((s) => s.cat === k)]), estado.cats, (k) => { tog(estado.cats, k); cambio(); });
    chips("#f-vel", Object.entries(window.VEL).map(([k, t]) => [k, t.split(" (")[0], null, cuenta((s) => s.velocidad === k)]), estado.vel, (k) => { tog(estado.vel, k); cambio(); });
    chips("#f-con", ["CCS 2", "Tipo 2", "CHAdeMO", "GB/T", "Tipo 1"].map((k) => [k, k, null, cuenta((s) => s.conectores.includes(k))]), estado.con, (k) => { tog(estado.con, k); cambio(); });
    chips("#f-estado", Object.entries(window.ESTADOS).map(([k, t]) => [k, t, COLOR_ESTADO[k], cuenta((s) => (s.estado || {})[k] > 0)]), estado.est, (k) => { tog(estado.est, k); cambio(); });
  }

  function resetEstado() { Object.assign(estado, estadoInicial()); }
  function sincronizarControles() {
    U.$("#f-solo-uno").checked = estado.soloUno; U.$("#f-region").value = estado.region; U.$("#f-lugar").value = estado.lugar;
    U.$("#f-buscar").value = estado.buscar; U.$("#f-kw-min").value = estado.kwMin; U.$("#f-kw-max").value = estado.kwMax;
    U.$("#f-precio").value = estado.precioMax; U.$("#f-precio-txt").textContent = estado.precioMax >= PRECIO_TOPE ? "sin tope" : U.pesos(estado.precioMax);
    U.$("#f-sin-precio").checked = estado.sinPrecio; U.$("#f-24").checked = estado.solo24; U.$("#f-compat").checked = estado.compat;
  }

  function iniciarControles() {
    const regiones = [...new Set(S.map((s) => s.region).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
    U.$("#f-region").insertAdjacentHTML("beforeend", regiones.map((r) => `<option>${U.esc(r)}</option>`).join(""));
    U.$("#f-lugar").insertAdjacentHTML("beforeend", Object.entries(window.LUGARES).map(([k, t]) => `<option value="${k}">${t} (${cuenta((s) => s.lugar === k)})</option>`).join(""));
    U.$("#f-solo-uno").addEventListener("change", (e) => { estado.soloUno = e.target.checked; estado.ops = estado.soloUno ? new Set(["voltex"]) : new Set(Object.keys(OPS)); cambio(); });
    U.$("#f-region").addEventListener("change", (e) => { estado.region = e.target.value; cambio(); encuadrar(); });
    U.$("#f-lugar").addEventListener("change", (e) => { estado.lugar = e.target.value; cambio(); });
    let t;
    U.$("#f-buscar").addEventListener("input", (e) => { clearTimeout(t); t = setTimeout(() => { estado.buscar = e.target.value.trim(); cambio(); }, 200); });
    U.$("#f-buscar").addEventListener("change", () => encuadrar());
    const kw = () => { estado.kwMin = U.val("f-kw-min"); estado.kwMax = U.val("f-kw-max") || 500; cambio(); };
    U.$("#f-kw-min").addEventListener("input", kw); U.$("#f-kw-max").addEventListener("input", kw);
    U.$("#f-precio").addEventListener("input", () => { estado.precioMax = U.val("f-precio"); U.$("#f-precio-txt").textContent = estado.precioMax >= PRECIO_TOPE ? "sin tope" : U.pesos(estado.precioMax); cambio(); });
    U.$("#f-sin-precio").addEventListener("change", (e) => { estado.sinPrecio = e.target.checked; cambio(); });
    U.$("#f-24").addEventListener("change", (e) => { estado.solo24 = e.target.checked; cambio(); });
    U.$("#f-compat").addEventListener("change", (e) => { estado.compat = e.target.checked; cambio(); });
    U.$("#f-limpiar").addEventListener("click", () => { resetEstado(); preguntaActiva = "todo"; sincronizarControles(); pintarPreguntas(); pintarChips(); aplicar(); });
  }

  function encuadrar() {
    if (!ultimaLista.length) return;
    mapa.fitBounds(L.latLngBounds(ultimaLista.map((s) => [s.lat, s.lon])).pad(0.08), { maxZoom: 14 });
  }

  function avisoAlcance() {
    U.$("#aviso-alcance").innerHTML = `Solo carga de acceso público. No están los electroterminales de buses, las faenas mineras ni los cargadores privados de empresas: Copec Voltex dice tener 2.399 puntos de carga en total (${U.fuente("forbes", "Forbes, oct. 2026")}), contra ${S.filter((s) => s.grupo === "voltex" && s.cat !== "pend").length} sitios públicos operando en estos datos.`;
  }

  // ---------- Modos ----------
  let modoActual = "explorar";
  const alSalir = {}, alEntrar = {};
  function setModo(m) {
    if (m === modoActual) return;
    alSalir[modoActual] && alSalir[modoActual]();
    modoActual = m;
    U.$$(".modos button").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.modo === m)));
    ["explorar", "viaje", "oport"].forEach((k) => (U.$("#modo-" + k).hidden = k !== m));
    if (m === "explorar") { if (!mapa.hasLayer(capa)) capa.addTo(mapa); aplicar(); }
    else mapa.removeLayer(capa);
    alEntrar[m] && alEntrar[m]();
    if (movil()) U.$("#mapa").scrollIntoView({ block: "start", behavior: "smooth" });
  }
  U.$$(".modos button").forEach((b) => b.addEventListener("click", () => setModo(b.dataset.modo)));

  window.MAPA = {
    estado, pasa, aplicar, mapa, encuadrar, setModo, setColor, marcadores, ficha,
    modo: () => modoActual,
    leyenda(html) { U.$("#leyenda").innerHTML = html; },
    registrarModo(m, entrar, salir) { alEntrar[m] = entrar; alSalir[m] = salir; },
    verConMiAuto() {
      setModo("explorar"); resetEstado(); estado.compat = true; preguntaActiva = "compat";
      setColor("costo", false); sincronizarControles(); pintarPreguntas(); pintarChips(); aplicar(); encuadrar();
    },
    enfocar(id) {
      const x = marcadores.get(id);
      if (!x) return;
      setModo("explorar");
      if (!capa.hasLayer(x.m)) { resetEstado(); preguntaActiva = "todo"; sincronizarControles(); pintarPreguntas(); pintarChips(); aplicar(); }
      U.$("#mapa").scrollIntoView({ block: "center" });
      mapa.invalidateSize();
      let abierto = false;
      const abrir = () => { if (!abierto) { abierto = true; x.m.openPopup(); } };
      mapa.once("moveend", abrir);
      mapa.setView([x.s.lat, x.s.lon], 15, { animate: false });
      setTimeout(abrir, 400);
    },
    invalidar() { mapa.invalidateSize(); },
  };

  window.MIAUTO.on(() => { pintarPreguntas(); if (colorModo === "costo") calcularCostos(); if (modoActual === "explorar") aplicar(); });

  iniciarControles();
  pintarPreguntas();
  pintarChips();
  avisoAlcance();
  aplicar();
})();
