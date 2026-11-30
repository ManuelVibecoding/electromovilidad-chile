// El negocio: qué vende Voltex, la economía de un cargador público, una propuesta de flota
// y cómo se arma una propuesta para una flota.

(function () {
  const S = window.SITIOS;
  const P = window.PRECIOS_DATOS;
  const SUP = window.SUP;
  const IVA = 1 + SUP.iva.v / 100;
  const v = S.filter((s) => s.grupo === "voltex");
  const vOp = v.filter((s) => s.cat !== "pend");
  const fecha = (window.META && (window.META.descargado_chile || window.META.descargado)) || "";
  const sec = `${U.fuente("sec", "SEC")}, ${U.esc(fecha)}`;

  // =============== 1. Qué vende ===============
  U.$("#n-negocios").innerHTML = [
    { et: "Para personas", h: "Carga pública", g: `${vOp.length} sitios`, p: `En estaciones Copec, calles, hoteles y malls. Cobra por kWh según la velocidad: de ${U.pesos(P.voltex_destino)} en un cargador de destino a ${U.pesos(P.voltex_ultra)} en uno ultra rápido. Es la cara visible, pero una parte chica del total: la empresa dice tener 2.399 puntos de carga.`, de: `${sec} · ${U.fuente("forbes", "Forbes")}` },
    { et: "Para empresas", h: "Flotas: buses, minería, logística", g: "94 · 20 · 559", p: "Diseña, construye, opera y mantiene la carga de flotas: 94 puntos para más de 150 buses de Codelco, 20 para 50 tractocamiones de Sotraser y Walmart, y seis electroterminales para 559 buses de Red. Contratos largos, con el uso asegurado.", de: `${U.fuente("codelco", "Codelco")} · ${U.fuente("sotraser", "Sotraser")} · ${U.fuente("dtpm", "DTPM")}` },
    { et: "Lo que hay detrás", h: "La energía", g: "44 GWh", p: "Además del cargador vende la electricidad, con contratos de largo plazo. Solo los electroterminales de buses suman 44 GWh de suministro. Al cliente le conviene porque la energía puede costar 70% a 80% menos que el combustible, según su gerente general.", de: `${U.fuente("dtpm", "Reporte Minero")} · ${U.fuente("df_larrondo", "DF")}` },
  ].map((c) => `<article class="negocio-carta"><div class="et">${c.et}</div><h4>${c.h}</h4><div class="grande">${c.g}</div><p>${c.p}</p><div class="de">${c.de}</div></article>`).join("");

  // =============== 2. Economía de un cargador ===============
  const T = window.TIPOS_CARGADOR;
  let tipo = "ultra";
  U.$("#c-tipo").innerHTML = Object.entries(T).map(([k, t]) => `<button data-k="${k}" class="${k === tipo ? "on" : ""}">${U.esc(t.nombre.split(" (")[0])}</button>`).join("");
  U.$$("#c-tipo button").forEach((b) => b.addEventListener("click", () => elegir(b.dataset.k)));

  function elegir(k) {
    tipo = k;
    U.$$("#c-tipo button").forEach((b) => b.classList.toggle("on", b.dataset.k === k));
    const t = T[k];
    const set = { "c-kw": t.kw, "c-precio": t.precio, "c-energia": SUP.costo_energia.v, "c-potencia": SUP.cargo_potencia.v, "c-inv": t.inversion, "c-vida": t.vida, "c-horas": t.horas, "c-entrega": t.entrega, "c-om": t.om };
    for (const [id, val] of Object.entries(set)) U.$("#" + id).value = val;
    U.$("#c-notas").innerHTML = [
      `<strong>Precio:</strong> ${t.nota_precio} ${U.fuente("sec", "SEC")}`,
      `<strong>Costo de la energía:</strong> ${U.sup(SUP.costo_energia.sup)} ${SUP.costo_energia.sup} ${U.fuente("cne_lic", "CNE")}`,
      `<strong>Cargo por potencia:</strong> ${U.sup(SUP.cargo_potencia.sup)} ${SUP.cargo_potencia.sup} ${U.fuente("at43_ej", "Ejemplo")} · ${U.fuente("at43", "Cómo se cobra")} · ${U.fuente("punta", "Horas punta")}. Se aplica a toda la potencia todos los meses, el caso más exigente: si el cargador no se usa en horas punta puede ser bastante menor.`,
      `<strong>Inversión:</strong> ${U.sup(t.nota_inv)} ${t.nota_inv} ${t.f_inv ? U.fuente(t.f_inv) : ""} Dólar a ${U.pesos(SUP.dolar.v)} ${U.fuente("dolar")}.`,
      `<strong>Vida útil, potencia entregada y mantención:</strong> ${U.sup("Supuestos propios")} La potencia entregada es menor al máximo porque muchos autos aceptan menos y la carga baja al llenarse.`,
      `<strong>IVA:</strong> ${SUP.iva.nota}`,
    ].map((x) => `<p>${x}</p>`).join("");
    calcularCargador();
  }

  const leerC = () => ({
    kw: U.val("c-kw"), precio: U.val("c-precio"), energia: U.val("c-energia"), potencia: U.val("c-potencia"),
    inv: U.val("c-inv"), vida: Math.max(1, U.val("c-vida")), horas: Math.min(24, Math.max(0, U.val("c-horas"))),
    entrega: U.val("c-entrega") / 100, om: U.val("c-om") / 100,
  });
  function resultado(p, horas) {
    const energia = p.kw * p.entrega * horas * 365;
    const ingreso = energia * p.precio / IVA;
    const costoEnergia = energia * p.energia;
    const bruto = ingreso - costoEnergia;
    const cargoPot = p.kw * p.potencia * 12;
    const om = p.inv * p.om;
    const neto = bruto - cargoPot - om;
    return { horas, energia, ingreso, costoEnergia, bruto, cargoPot, om, neto, payback: neto > 0 ? p.inv / neto : Infinity };
  }
  function horasPara(p, meta) {
    const porHora = p.kw * p.entrega * 365 * (p.precio / IVA - p.energia);
    return porHora <= 0 ? Infinity : (p.kw * p.potencia * 12 + p.inv * p.om + meta) / porHora;
  }
  const kpi = (t, val, s = "", cls = "") => `<div class="kpi ${cls}"><div class="t">${t}</div><div class="v">${val}</div><div class="s">${s}</div></div>`;

  function calcularCargador() {
    const p = leerC();
    if (!(p.kw > 0)) return;
    U.$("#c-horas-txt").textContent = `${U.num(p.horas, 2)} h (${U.pct(p.horas / 24)} del día)`;
    const r = resultado(p, p.horas);
    const hCero = horasPara(p, 0), hVida = horasPara(p, p.inv / p.vida);
    const sinIva = p.precio / IVA, margenKwh = sinIva - p.energia;
    const fijos = p.kw * p.potencia * 12 + p.inv * p.om;
    const nombre = T[tipo].nombre.split(" (")[0].replace(/^./, (c) => c.toLowerCase());

    U.$("#n-explica").innerHTML = `<p class="parrafo">Un cargador ${U.esc(nombre)} se parece a un local comercial: gana un margen por cada kWh que vende, pero tiene gastos que corren aunque no entre nadie.</p>
      <div class="explica">
        <div class="e"><div class="v">${U.pesos(p.precio)}</div><p>Precio por kWh con IVA (${U.pesos(sinIva)} sin IVA). Es lo que cobra Voltex en este tipo de cargador.</p></div>
        <div class="e"><div class="v">${U.pesos(margenKwh)}</div><p>Le queda por kWh después de comprar la energía a unos ${U.pesos(p.energia)}.</p></div>
        <div class="e"><div class="v neg">${U.mm(fijos)}</div><p>Gastos fijos al año: cargo por potencia de la distribuidora y mantención. Se pagan aunque nadie cargue.</p></div>
      </div>`;

    const verbo = r.neto < 0 ? `<span class="pierde">pierde ${U.mm(-r.neto)} al año</span>` : r.payback <= p.vida ? `<span class="gana">gana ${U.mm(r.neto)} al año</span>` : `<span class="justo">apenas gana ${U.mm(r.neto)} al año</span>`;
    const pagaInv = r.payback <= p.vida ? `y paga su inversión de ${U.mm(p.inv, 0)} en ${U.num(r.payback, 1)} años.` : Number.isFinite(hVida) ? `y no alcanza a pagar su inversión de ${U.mm(p.inv, 0)} en ${p.vida} años: para eso necesita ${U.num(hVida, 1)} horas al día.` : "y con estos valores el precio no cubre ni la energía.";
    U.$("#c-veredicto").innerHTML = `Con ${U.num(p.horas, 1)} horas al día con un auto cargando, este cargador ${verbo} ${pagaInv}`;

    U.$("#c-kpis").innerHTML =
      kpi("Energía vendida al año", `${U.num(r.energia / 1000, 1)} MWh`) +
      kpi("Margen bruto", U.mm(r.bruto), "ingreso menos energía", r.bruto < 0 ? "neg" : "") +
      kpi("Para no perder plata", Number.isFinite(hCero) ? `${U.num(hCero, 1)} h/día` : "nunca", Number.isFinite(hCero) ? `${U.pct(hCero / 24)} del día` : "") +
      kpi("Años para recuperar", Number.isFinite(r.payback) && r.payback < 50 ? `${U.num(r.payback, 1)}` : "no recupera", `vida útil: ${p.vida} años`, r.payback <= p.vida ? "pos" : "neg");

    const max = Math.max(r.ingreso, 1);
    const fila = (t, val, cls) => `<div class="cascada-fila"><span>${t}</span><span class="b ${cls}" style="width:${Math.min(100, Math.abs(val) / max * 100)}%"></span><span class="num">${U.mm(val)}</span></div>`;
    U.$("#c-cascada").innerHTML = `<h3 class="sub" style="margin-top:0">De dónde sale el resultado (al año)</h3>` +
      fila("Ingreso sin IVA", r.ingreso, "fuerte") + fila("Energía comprada", -r.costoEnergia, "neg") +
      fila("Cargo por potencia", -r.cargoPot, "neg") + fila("Mantención", -r.om, "neg") + fila("Resultado", r.neto, r.neto >= 0 ? "pos" : "neg");

    grafico(p, r, hCero, hVida);
    U.$("#n-conclusion-1").innerHTML = `Lectura propia: en carga pública gana quien tiene las ubicaciones con más tráfico, por eso importan las estaciones Copec en carretera y los ultra rápidos. Y por eso las flotas son tan atractivas: un contrato asegura el uso que un cargador público tiene que salir a buscar.`;
  }

  function grafico(p, actual, hCero, hVida) {
    const cont = U.$("#c-grafico");
    const hMax = Math.max(12, Math.min(24, Math.ceil(Math.max(Number.isFinite(hVida) ? hVida * 1.2 : 0, p.horas * 1.3))));
    const pasos = hMax * 4;
    const puntos = Array.from({ length: pasos + 1 }, (_, i) => resultado(p, (i / pasos) * hMax));
    const meta = p.inv / p.vida;
    const ys = puntos.map((x) => x.neto).concat([0, meta]);
    let yMin = Math.min(...ys), yMax = Math.max(...ys);
    const pad = (yMax - yMin) * 0.08; yMin -= pad; yMax += pad;
    const W = Math.max(320, Math.round(cont.clientWidth || 760)), angosto = W < 560;
    const H = angosto ? 270 : 330, m = { t: 26, r: 12, b: 40, l: angosto ? 40 : 56 };
    const x = (h) => m.l + (h / hMax) * (W - m.l - m.r);
    const y = (val) => m.t + (1 - (val - yMin) / (yMax - yMin)) * (H - m.t - m.b);
    const ticksY = escala(yMin, yMax, 5);
    const paso = hMax > 12 ? 4 : 2;
    const ticksX = Array.from({ length: hMax / paso + 1 }, (_, i) => i * paso);
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Resultado anual según horas de uso">`;
    svg += `<text x="${m.l}" y="12" font-size="12" fill="#52514e">Resultado al año, millones de $</text>`;
    svg += ticksY.map((val) => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(val)}" y2="${y(val)}" stroke="#e2e0d8"/><text x="${m.l - 8}" y="${y(val) + 4}" text-anchor="end" font-size="12" fill="#52514e">${U.num(val / 1e6, Math.abs(yMax - yMin) < 20e6 ? 1 : 0)}</text>`).join("");
    svg += ticksX.map((h) => `<text x="${x(h)}" y="${H - m.b + 18}" text-anchor="middle" font-size="12" fill="#52514e">${h}</text>`).join("");
    svg += `<text x="${(m.l + W - m.r) / 2}" y="${H - 4}" text-anchor="middle" font-size="12" fill="#52514e">Horas al día con un auto cargando</text>`;
    svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(0)}" y2="${y(0)}" stroke="#15140f" stroke-width="1.5"/>`;
    svg += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(meta)}" y2="${y(meta)}" stroke="#1c5cab" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    svg += `<text x="${W - m.r}" y="${y(meta) - 6}" text-anchor="end" font-size="12" fill="#1c5cab">${angosto ? "Pagar la inversión" : "Necesario para pagar la inversión"} en ${p.vida} años</text>`;
    const path = (cond) => { let d = "", on = false; puntos.forEach((pt) => { if (cond(pt.neto)) { d += `${on ? "L" : "M"}${x(pt.horas).toFixed(1)},${y(pt.neto).toFixed(1)}`; on = true; } else on = false; }); return d; };
    svg += `<path d="${path((val) => val <= 0)}" fill="none" stroke="#c23434" stroke-width="2.5"/><path d="${path((val) => val >= 0)}" fill="none" stroke="#0a7d0a" stroke-width="2.5"/>`;
    if (Number.isFinite(hCero) && hCero <= hMax) svg += `<line x1="${x(hCero)}" x2="${x(hCero)}" y1="${y(0) - 6}" y2="${y(0) + 6}" stroke="#15140f" stroke-width="2"/><text x="${x(hCero) + 6}" y="${y(0) + 18}" font-size="12" fill="#15140f">Equilibrio: ${U.num(hCero, 1)} h</text>`;
    const izq = x(actual.horas) > W * 0.6;
    svg += `<circle cx="${x(actual.horas)}" cy="${y(actual.neto)}" r="6.5" fill="#15140f" stroke="#fcfcfb" stroke-width="2"/>`;
    svg += `<text x="${x(actual.horas) + (izq ? -10 : 10)}" y="${y(actual.neto) + (actual.neto > meta ? -12 : 38)}" text-anchor="${izq ? "end" : "start"}" font-size="12" font-weight="700" fill="#15140f" paint-order="stroke" stroke="#fcfcfb" stroke-width="4">Tu elección: ${U.mm(actual.neto)}</text>`;
    svg += `<line id="c-cruz" x1="0" x2="0" y1="${m.t}" y2="${H - m.b}" stroke="#7a7973" visibility="hidden"/><rect id="c-hit" x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}" fill="transparent" style="cursor:pointer"/></svg><div class="tooltip" id="c-tip" hidden></div>`;
    cont.innerHTML = svg;
    const tip = U.$("#c-tip"), cruz = U.$("#c-cruz"), hit = U.$("#c-hit"), el = cont.querySelector("svg");
    const horaDe = (ev) => { const r = el.getBoundingClientRect(); const px = ((ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left) * (W / r.width); return Math.round(Math.max(0, Math.min(hMax, ((px - m.l) / (W - m.l - m.r)) * hMax)) * 4) / 4; };
    const mover = (ev) => {
      const pt = resultado(p, horaDe(ev)), r = el.getBoundingClientRect();
      cruz.setAttribute("x1", x(pt.horas)); cruz.setAttribute("x2", x(pt.horas)); cruz.setAttribute("visibility", "visible");
      tip.hidden = false;
      tip.innerHTML = `<strong>${U.num(pt.horas, 2)} h/día</strong><br>Resultado: ${U.mm(pt.neto)}<br>Recupera en: ${Number.isFinite(pt.payback) && pt.payback < 50 ? U.num(pt.payback, 1) + " años" : "no recupera"}`;
      tip.style.left = Math.min(r.width - 160, Math.max(0, (x(pt.horas) / W) * r.width + 10)) + "px"; tip.style.top = "8px";
    };
    hit.addEventListener("mousemove", mover); hit.addEventListener("touchmove", mover, { passive: true });
    hit.addEventListener("mouseleave", () => { tip.hidden = true; cruz.setAttribute("visibility", "hidden"); });
    hit.addEventListener("click", (ev) => { U.$("#c-horas").value = horaDe(ev); calcularCargador(); });
    U.$("#c-tabla").innerHTML = `<thead><tr><th>Horas al día</th><th>% del día</th><th>MWh/año</th><th>Resultado</th><th>Años para recuperar</th></tr></thead><tbody>` +
      Array.from({ length: hMax + 1 }, (_, h) => resultado(p, h)).map((q) => `<tr><td>${q.horas}</td><td>${U.pct(q.horas / 24)}</td><td>${U.num(q.energia / 1000, 1)}</td><td>${U.mm(q.neto)}</td><td>${Number.isFinite(q.payback) && q.payback < 50 ? U.num(q.payback, 1) : "no recupera"}</td></tr>`).join("") + "</tbody>";
  }
  function escala(min, max, n) {
    const p0 = (max - min) / n, mag = Math.pow(10, Math.floor(Math.log10(p0)));
    const paso = [1, 2, 2.5, 5, 10].map((f) => f * mag).find((s) => s >= p0) || p0;
    const out = []; for (let val = Math.ceil(min / paso) * paso; val <= max; val += paso) out.push(Math.round(val) + 0); return out;
  }
  ["c-kw", "c-precio", "c-energia", "c-potencia", "c-inv", "c-vida", "c-entrega", "c-om", "c-horas"].forEach((id) => U.$("#" + id).addEventListener("input", calcularCargador));

  // =============== 3. Propuesta para una flota ===============
  const VEH = window.VEHICULOS_FLOTA, CARG = window.CARGADORES_FLOTA, CASOS = window.CASOS_FLOTA;
  const PLURAL = { furgon: "furgones de última milla", camioneta: "camionetas", bus: "buses de personal minero", camion: "tractocamiones" };
  const PRECIO_ENERGIA_FLOTA = 150;
  let caso = "reparto";
  U.$("#b-tipo").innerHTML = Object.entries(VEH).map(([k, x]) => `<option value="${k}">${U.esc(x.nombre)}</option>`).join("");
  U.$("#b-cargador").innerHTML = CARG.map((c) => `<option value="${c.kw}">${c.tipo} ${c.kw} kW (${U.mm(c.inv, 0)} c/u)</option>`).join("");
  U.$("#b-casos").innerHTML = Object.entries(CASOS).map(([k, c]) => `<button data-k="${k}">${U.esc(c.nombre.split(":")[0])}</button>`).join("") + `<button data-k="">Mi propio caso</button>`;
  U.$$("#b-casos button").forEach((b) => b.addEventListener("click", () => { aplicarCaso(b.dataset.k); calcularFlota(); }));
  U.$("#b-p-diesel").value = Math.round(SUP.diesel.v / IVA);
  U.$("#b-p-energia").value = PRECIO_ENERGIA_FLOTA;
  U.$("#b-p-potencia").value = SUP.cargo_potencia.v;

  function notasSup() {
    const k = U.$("#b-tipo").value, x = VEH[k];
    const cons = x.f_cons ? `${x.nota_cons || ""} ${U.fuente(x.f_cons)}` : `${U.sup(x.sup_cons)} ${x.sup_cons}`;
    const dies = x.f_diesel ? U.fuente(x.f_diesel) : `${U.sup(x.sup_diesel)} ${x.sup_diesel}`;
    U.$("#b-sup-notas").innerHTML = [
      `<strong>${U.esc(x.nombre)}:</strong> ${U.num(x.cons, 1)} kWh/100 km. ${cons} Diésel ${U.num(x.diesel, 1)} L/100 km. ${dies}`,
      `Diésel: ${U.pesos(SUP.diesel.v)}/L con IVA, ${U.pesos(Math.round(SUP.diesel.v / IVA))} neto. ${SUP.diesel.nota} ${U.fuente("diesel", "Urvan")} · ${U.fuente("diesel_enap", "ENAP")}. Los camiones pueden recuperar parte del impuesto específico; no se modela.`,
      `${U.sup("Precio de energía para la empresa")} Energía a $${PRECIO_ENERGIA_FLOTA}/kWh neto: supuesto propio sobre el costo de referencia de ${U.pesos(SUP.costo_energia.v)}/kWh más un margen. En un contrato real lo fija el suministrador.`,
      `Cargo por potencia: ${SUP.cargo_potencia.sup} ${U.fuente("at43_ej", "Ejemplo")}. Se cobra por la demanda en horas punta (${U.fuente("punta", "abril a agosto, 18:00 a 22:00")}): cargando de noche baja mucho.`,
      `Inversión por cargador: ${CARG.map((c) => `${c.kw} kW ${U.mm(c.inv, 0)}`).join("; ")}. ${U.sup("Supuestos con base en ICCT 2019")} ${U.fuente("icct2019", "ICCT 2019")}, más obras eléctricas y empalme.`,
    ].map((t) => `<p>${t}</p>`).join("");
  }
  function aplicarTipo(k) { U.$("#b-cons").value = VEH[k].cons; U.$("#b-diesel").value = VEH[k].diesel; notasSup(); }
  function aplicarCaso(k) {
    caso = k;
    U.$$("#b-casos button").forEach((b) => b.classList.toggle("on", b.dataset.k === k));
    const c = CASOS[k];
    if (!c) { U.$("#b-caso-txt").innerHTML = "Ajusta los datos de tu cliente."; return; }
    U.$("#b-tipo").value = c.tipo; aplicarTipo(c.tipo);
    U.$("#b-n").value = c.n; U.$("#b-km").value = c.km; U.$("#b-dias").value = c.dias; U.$("#b-horas").value = c.horas; U.$("#b-cargador").value = c.cargador;
    U.$("#b-caso-txt").innerHTML = `${U.esc(c.hecho)} ${U.fuente(c.f)}<br>${U.sup(c.sup)} ${U.esc(c.sup)}`;
  }
  const leerF = () => {
    const kw = Number(U.$("#b-cargador").value);
    return {
      tipo: U.$("#b-tipo").value, n: Math.max(1, Math.round(U.val("b-n"))), km: U.val("b-km"), dias: U.val("b-dias"),
      cons: U.val("b-cons"), diesel: U.val("b-diesel"), pDiesel: U.val("b-p-diesel"), pEnergia: U.val("b-p-energia"),
      pPotencia: U.val("b-p-potencia"), horas: Math.max(0.5, U.val("b-horas")), carg: CARG.find((c) => c.kw === kw),
      sobrecosto: U.val("b-sobrecosto"), perdida: U.val("b-perdida") / 100, util: Math.max(0.05, U.val("b-util") / 100),
      coinc: U.val("b-coinc") / 100, om: U.val("b-om") / 100, obras: U.val("b-obras") / 100,
    };
  };
  function flota(p) {
    const eVehDia = (p.km * p.cons / 100) / (1 - p.perdida);
    const eAnual = eVehDia * p.n * p.dias;
    const kwMinVeh = eVehDia / p.horas;
    let nCarg = Math.ceil((eVehDia * p.n) / (p.carg.kw * p.horas * p.util));
    const noAlcanza = kwMinVeh > p.carg.kw;
    if (noAlcanza) nCarg = p.n * Math.ceil(kwMinVeh / p.carg.kw);
    const kwInst = nCarg * p.carg.kw;
    const inversion = nCarg * p.carg.inv * (1 + p.obras);
    const costoEnergia = eAnual * p.pEnergia, costoPotencia = kwInst * p.coinc * p.pPotencia * 12, costoElec = costoEnergia + costoPotencia;
    const kmAnual = p.n * p.km * p.dias, litros = kmAnual * p.diesel / 100, costoDiesel = litros * p.pDiesel;
    const om = inversion * p.om, ahorro = costoDiesel - costoElec - om;
    return { eVehDia, eAnual, kwMinVeh, nCarg, noAlcanza, kwInst, inversion, costoEnergia, costoPotencia, costoElec, kmAnual, litros, costoDiesel, om, ahorro,
      payback: ahorro > 0 ? inversion / ahorro : Infinity, paybackTotal: ahorro > 0 ? (inversion + p.n * p.sobrecosto) / ahorro : Infinity };
  }
  const anios = (x) => Number.isFinite(x) ? (x > 30 ? "más de 30 años" : `${U.num(x, 1)} años`) : "no se recupera";

  function calcularFlota() {
    const p = leerF(), r = flota(p), veh = PLURAL[p.tipo];
    U.$("#b-kpis-1").innerHTML =
      kpi("Energía al año", `${U.num(r.eAnual / 1000, 0)} MWh`, `${U.num(r.eVehDia, 0)} kWh por vehículo al día`) +
      kpi("Cargadores", `${r.nCarg} de ${p.carg.kw} kW`, `${U.num(p.n / r.nCarg, 1)} vehículos por cargador · ${U.num(r.kwInst)} kW instalados`) +
      kpi("Inversión en carga", U.mm(r.inversion, 0), "equipos, instalación y obras") +
      (r.noAlcanza ? `<p class="nota" style="color:var(--malo)">Con ${p.carg.kw} kW un vehículo no alcanza a cargar en ${p.horas} horas (necesita ${U.num(r.kwMinVeh, 1)} kW). Usa un cargador más potente.</p>` : "");
    const max = Math.max(r.costoDiesel, r.costoElec + r.om);
    const fila = (t, val, cls) => `<div class="cascada-fila"><span>${t}</span><span class="b ${cls}" style="width:${(Math.abs(val) / max) * 100}%"></span><span class="num">${U.mm(val, 0)}</span></div>`;
    U.$("#b-comparacion").innerHTML = fila("Diésel al año", r.costoDiesel, "fuerte") + fila("Electricidad", r.costoElec, "") + fila("Mantención carga", r.om, "") + fila("Ahorro", r.ahorro, r.ahorro >= 0 ? "pos" : "neg");
    U.$("#b-kpis-2").innerHTML =
      kpi("Ahorro al año", U.mm(r.ahorro, 0), `${U.pct(r.ahorro / r.costoDiesel)} del gasto en diésel`, r.ahorro >= 0 ? "pos" : "neg") +
      kpi("Recupera la inversión en", anios(r.payback), p.sobrecosto > 0 ? `${anios(r.paybackTotal)} con el sobrecosto de los vehículos` : "solo la carga, sin el precio de los vehículos", r.payback < 8 ? "pos" : "");

    const c = CASOS[caso];
    const titulo = c ? c.nombre : `Flota de ${p.n} ${veh}`;
    U.$("#b-propuesta").innerHTML = `
      <div class="et">Paso 4 · La propuesta en una página</div>
      <h4>${U.esc(titulo)}</h4>
      <p class="resumen">Proponemos electrificar ${p.n} ${veh} que recorren ${U.num(p.km)} km al día durante ${U.num(p.dias)} días al año. Necesitan unos <strong>${U.num(r.eAnual / 1000, 0)} MWh al año</strong>. Con ${U.num(p.horas, 1)} horas para cargar, la solución son <strong>${r.nCarg} cargadores de ${p.carg.kw} kW</strong>, con una inversión aproximada de <strong>${U.mm(r.inversion, 0)}</strong>. La electricidad costaría ${U.mm(r.costoElec, 0)} al año contra ${U.mm(r.costoDiesel, 0)} en diésel: ${r.ahorro > 0 ? `un ahorro de <strong>${U.mm(r.ahorro, 0)} al año (${U.pct(r.ahorro / r.costoDiesel)})</strong>, que recupera la inversión en carga en <strong>${anios(r.payback)}</strong>.` : "con estos supuestos no hay ahorro; hay que revisar la tarifa, el cargo por potencia o el uso."}</p>
      <div class="dos-col iguales">
        <div><h5>Qué incluye</h5><ul><li>Diseño, construcción, operación y mantención de los cargadores, con monitoreo remoto.</li><li>Energía con contrato de largo plazo.</li><li>Carga programada fuera de horas punta para bajar el cargo por potencia.</li></ul></div>
        <div><h5>Qué validar con el cliente</h5><ul><li>Km reales por vehículo: el día más largo define batería y potencia.</li><li>Ventanas de carga reales y si caen en horas punta.</li><li>Capacidad del empalme: suele ser el costo escondido.</li><li>Lo que paga hoy en diésel, con descuentos.</li></ul></div>
      </div>
      ${c ? `<p class="nota"><strong>Contraste con el caso real:</strong> ${U.esc(c.hecho)} ${U.fuente(c.f)} El modelo propone ${r.nCarg} cargadores con los supuestos de arriba.</p>` : ""}
      <p class="cuidado nota">Cifras referenciales con supuestos editables y fuentes; no son datos de Copec Voltex ni del cliente.</p>`;
  }
  U.$("#b-tipo").addEventListener("change", (e) => { aplicarTipo(e.target.value); aplicarCaso(""); calcularFlota(); });
  U.$$("#n-3 input, #b-cargador").forEach((el) => el.addEventListener("input", calcularFlota));

  // =============== 4. Tarjetas para practicar ===============
  const resto = S.filter((s) => s.grupo !== "voltex");
  const cnt = (arr, f) => arr.filter(f).length;
  const ultraV = cnt(vOp, (s) => s.velocidad === "ultra_rapida"), ultraR = cnt(resto, (s) => s.velocidad === "ultra_rapida");
  const cat = (k) => cnt(v, (s) => s.cat === k);
  const rm = cnt(vOp, (s) => s.region === "Metropolitana") / vOp.length;
  const dcV = U.suma(vOp.filter((s) => !s.hub), (s) => s.conectores_dc), dcT = U.suma(S.filter((s) => !s.hub), (s) => s.conectores_dc);
  const enel = S.filter((s) => s.grupo === "enelx" && s.precio_max != null);
  const enel439 = cnt(enel, (s) => s.precio_min === 439 && s.precio_max === 439);
  const foto = (arr) => { const t = {}; arr.filter((s) => !s.hub).forEach((s) => Object.entries(s.estado || {}).forEach(([k, n]) => (t[k] = (t[k] || 0) + n))); const tot = U.suma(Object.values(t)); return (k) => (t[k] || 0) / tot; };
  const fv = foto(vOp);

  const TARJ = [
    { tema: "Voltex", q: "¿Quién es el primer operador de carga pública en Chile y por cuánto?", c: "37,1%", r: "Copec Voltex, con 172 instalaciones en 2025, contra 171 de Enel Mobility (36,9%) y 42 de Enex (9,1%). Prácticamente un empate con Enel.", de: U.fuente("sec_reporte", "SEC, Reporte 2026") },
    { tema: "Voltex", q: "¿Cuántos puntos de carga dice tener Voltex en total, y cuántos son públicos?", c: "2.399", r: `Según la empresa. En la plataforma pública aparecen ${vOp.length} sitios operando: la mayor parte del negocio está en flotas, buses y minería.`, de: `${U.fuente("forbes", "Forbes")} · ${sec}` },
    { tema: "Voltex", q: "¿Cuántos sitios públicos ultra rápidos tiene Voltex contra la competencia?", c: `${ultraV} contra ${ultraR}`, r: "Ultra rápidos (150 kW o más) de Voltex contra toda la competencia junta. Es su ventaja más clara en la red pública.", de: sec },
    { tema: "Voltex", q: "¿Cómo se reparte la red pública de Voltex por tipo de cargador?", c: `${cat("ultra")} · ${cat("rapida")} · ${cat("urbano")} · ${cat("destino")}`, r: `Ultra rápidos, rápidos (casi todos 50 kW en la Ruta 5), urbanos de 22 kW y de destino de 7,4 kW. Más ${cat("hub")} hubs en malls y ${cat("pend")} en proceso. ${U.pct(rm)} está en la Región Metropolitana.`, de: sec },
    { tema: "Voltex", q: "¿Qué parte de los conectores DC públicos del país es de Voltex?", c: U.pct(dcV / dcT), r: `${U.num(dcV)} de ${U.num(dcT)} conectores DC (sin hubs).`, de: sec },
    { tema: "Precios", q: "¿Cuánto cobra Voltex por kWh?", c: `${U.pesos(P.voltex_destino)} a ${U.pesos(P.voltex_ultra)}`, r: `Según la velocidad (mediana): destino ${U.pesos(P.voltex_destino)}, urbano ${U.pesos(P.voltex_urbano)}, rápida ${U.pesos(P.voltex_rapida)}, ultra rápida ${U.pesos(P.voltex_ultra)}.`, de: sec },
    { tema: "Precios", q: "¿Cómo cobra Enel X?", c: U.pesos(P.enelx), r: enel439 === enel.length ? `Lo mismo en toda su red: sus ${enel.length} sitios con precio están a $439 por kWh, sea carga lenta o rápida.` : `${enel439} de ${enel.length} sitios a $439.`, de: sec },
    { tema: "Precios", q: "¿Cuántas veces más caro es un kWh en la ultra rápida que en casa?", c: `${U.num(P.voltex_ultra / SUP.luz_casa.v, 1)} veces`, r: `${U.pesos(P.voltex_ultra)} en la ultra rápida de Voltex contra ${U.pesos(SUP.luz_casa.v)} con tarifa BT1 en casa. En la carga pública se paga por tiempo y conveniencia.`, de: `${sec} · ${U.fuente("enel_bt1", "BT1")}` },
    { tema: "Precios", q: "¿Qué tan ocupados estaban los cargadores de Voltex al descargar los datos?", c: `${U.pct(fv("disponible"))} disponibles`, r: `${U.pct(fv("ocupado"))} ocupados, ${U.pct(fv("no_disponible"))} no disponibles y ${U.pct(fv("fuera_de_linea"))} fuera de línea (sin hubs). Es una foto de un momento, no un promedio.`, de: sec },
    { tema: "Proyectos", q: "¿Qué se adjudicó Voltex en la licitación de buses del DTPM?", c: "559 buses", r: "Seis electroterminales en San Bernardo, Maipú, Pudahuel y Quilicura (feb. 2026), con 44 GWh de suministro. Según Copec, energizará el 63% de la flota eléctrica de Red.", de: U.fuente("dtpm", "Reporte Minero") },
    { tema: "Proyectos", q: "¿Qué hizo Voltex con Codelco?", c: "94 puntos", r: "De carga para más de 150 buses de personal en El Teniente, Andina y Chuquicamata, con instalación, mantención y monitoreo remoto. Partió en 2021 con 2 cargadores para 7 buses.", de: U.fuente("codelco", "Portal Minero") },
    { tema: "Proyectos", q: "¿Qué hizo Voltex con Sotraser y Walmart?", c: "20 puntos", r: "Un terminal de 20 puntos de carga para 50 tractocamiones eléctricos; inversión total de US$11 millones con Andes Motor (dic. 2024).", de: U.fuente("sotraser", "Reporte Minero") },
    { tema: "Proyectos", q: "¿Qué es el Trapananda?", c: "Remolcador", r: "El primer remolcador eléctrico de Latinoamérica (SAAM Towage con ENAP). Copec Voltex hizo la ingeniería.", de: U.fuente("trapananda", "Portal Innova") },
    { tema: "Proyectos", q: "¿Qué alianza firmó Copec con Tesla?", c: "cada 200 km", r: "Superchargers en estaciones Copec entre La Serena y Puerto Montt (ene. 2026).", de: U.fuente("tesla_alianza", "DF") },
    { tema: "Proyectos", q: "¿Cuánto menos cuesta la energía eléctrica que el combustible, según Voltex?", c: "70% a 80%", r: "Según Francisco Larrondo, gerente general. Ven casos exitosos en última milla, retail, consumo masivo y logística.", de: U.fuente("df_larrondo", "DF") },
    { tema: "Mercado", q: "¿Cuánto ganó Empresas Copec a septiembre de 2026?", c: "US$1.001 millones", r: "58% más que un año antes.", de: U.fuente("copec_utilidad", "Diario Estrategia") },
    { tema: "Mercado", q: "¿Cuántos buses eléctricos hay en Santiago?", c: "4.088", r: "62% de la flota de Red (feb. 2026).", de: U.fuente("buses_mtt", "MTT") },
    { tema: "Mercado", q: "¿Qué parte de las flotas de empresas es eléctrica?", c: "2%", r: "97% es diésel o bencina. 53% de las flotas recorre menos de 100 km al día y 84% dice que la infraestructura de carga es una barrera importante.", de: U.fuente("df_larrondo", "Encuesta CMS y Feedback") },
    { tema: "Mercado", q: "¿Qué parte de las ventas de autos livianos son enchufables?", c: "6,4%", r: "A julio de 2026. Sin incentivos no se llega a la meta de 20% en 2030.", de: U.fuente("anac", "ANAC") },
    { tema: "Mercado", q: "¿Cómo va la instalación de cargadores públicos en 2026?", c: "-42%", r: "155 inscritos entre enero y julio, 42% menos que un año antes.", de: U.fuente("anac", "ANAC") },
    { tema: "Mercado", q: "¿Cuánto cuesta el diésel hoy?", c: `${U.pesos(SUP.diesel.v)}/L`, r: "Promedio nacional al 24 nov. 2026, tras bajar $142 por acuerdo con camioneros; congelado hasta marzo de 2027.", de: `${U.fuente("diesel", "Urvan")} · ${U.fuente("diesel_baja", "BioBio")}` },
  ];
  let temaActivo = "Todos";
  function tarjetas() {
    const temas = ["Todos", ...new Set(TARJ.map((t) => t.tema))];
    U.$("#t-temas").innerHTML = temas.map((t) => `<button data-t="${t}" class="${t === temaActivo ? "on" : ""}">${t}</button>`).join("");
    U.$$("#t-temas button").forEach((b) => b.addEventListener("click", () => { temaActivo = b.dataset.t; tarjetas(); }));
    U.$("#t-tarjetas").innerHTML = TARJ.filter((t) => temaActivo === "Todos" || t.tema === temaActivo).map((t) => `
      <div class="tarjeta" role="button" tabindex="0" aria-label="${U.esc(t.q)}"><div class="cara">
        <div class="frente"><div class="tema">${t.tema}</div><div class="preg">${U.esc(t.q)}</div><div class="ver">Toca para ver la respuesta</div></div>
        <div class="dorso"><div class="cifra">${t.c}</div><p class="resp">${t.r}</p><div class="de">${t.de}</div></div>
      </div></div>`).join("");
    U.$$("#t-tarjetas .tarjeta").forEach((el) => {
      const voltear = (e) => { if (e.target.closest("a")) return; el.classList.toggle("volteada"); };
      el.addEventListener("click", voltear);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.classList.toggle("volteada"); } });
    });
  }

  elegir("ultra");
  aplicarCaso("reparto");
  calcularFlota();
  if (U.$("#t-tarjetas")) tarjetas(); // la versión pública no trae la sección de práctica
  window.addEventListener("resize", () => { clearTimeout(window.__rzn); window.__rzn = setTimeout(calcularCargador, 150); });
  window.NEGOCIO = { calcularCargador, calcularFlota, resultado, flota, leerC, leerF };
})();
