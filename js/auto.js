// Mi auto: galería con fotos, ficha del auto, costo y tiempo de carga, cada 100 km y dónde cargar.

(function () {
  const P = window.PRECIOS_DATOS;
  const SUP = window.SUP;
  const AUTOS = window.AUTOS;
  const MA = window.MIAUTO;

  // ---------- Galería ----------
  function galeria() {
    const a = MA.get();
    U.$("#a-galeria").innerHTML = AUTOS.map((x) => `<button type="button" class="carta-auto" role="option" data-id="${x.id}" aria-selected="${!a.manual && a.id === x.id}">
        ${x.foto ? `<img src="${x.foto.img}" alt="${U.esc(x.nombre)}" loading="lazy">` : `<div class="sin-foto">?</div>`}
        <span>${U.esc(x.nombre)}</span><small>${U.esc(x.tipo || "")}</small></button>`).join("") +
      `<button type="button" class="carta-auto" role="option" data-id="manual" aria-selected="${!!a.manual}"><div class="sin-foto">+</div><span>Otro auto</span><small>Ingresar a mano</small></button>`;
    U.$$("#a-galeria .carta-auto").forEach((b) => b.addEventListener("click", () => {
      if (b.dataset.id === "manual") { MA.set({ manual: true, nombre: "Mi auto" }); U.$("#a-ajustes").open = true; U.$("#a-ajustes").scrollIntoView({ behavior: "smooth", block: "center" }); }
      else MA.elegir(b.dataset.id);
    }));
  }

  // ---------- Ficha principal ----------
  function hero() {
    const a = MA.get(), f = a.manual ? null : MA.ficha(a.id);
    const rango = (a.bat / a.cons) * 100;
    const foto = f?.foto
      ? `<figure><img src="${f.foto.img}" alt="${U.esc(a.nombre)}"><figcaption>${f.foto.nota ? U.esc(f.foto.nota) + ". " : ""}Foto: ${U.esc(f.foto.autor)}, <a href="${f.foto.pagina}" target="_blank" rel="noopener">${U.esc(f.foto.licencia)}, Wikimedia Commons</a></figcaption></figure>`
      : `<figure><div class="sin-foto" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:var(--serif);font-size:3rem;color:var(--tinta-2)">${U.esc(a.nombre.slice(0, 1))}</div></figure>`;
    const spec = (t, v) => `<div class="spec"><div class="t">${t}</div><div class="v">${v}</div></div>`;
    U.$("#a-hero").innerHTML = `${foto}<div class="datos">
      <div class="tipo">${U.esc(f?.tipo || "Ingresado a mano")}</div>
      <h2>${U.esc(a.nombre)}</h2>
      <div class="autonomia">${U.num(rango)} km <small>de autonomía aproximada</small></div>
      <p class="nota">Del 10% al 80% son unos ${U.num(rango * 0.7)} km. En carretera o con aire acondicionado puede bajar bastante.</p>
      <div class="specs">
        ${spec("Batería útil", `${U.num(a.bat, 1)} kWh`)}${spec("Consumo", `${U.num(a.cons, 1)} kWh/100 km`)}
        ${spec("Carga AC máxima", `${U.num(a.ac, 1)} kW · ${U.esc(a.ac_con)}`)}${spec("Carga DC máxima", a.dc && a.dc_con ? `${U.num(a.dc)} kW · ${U.esc(a.dc_con)}` : "No carga en DC")}
      </div>
      <span class="aprox">Datos aproximados, tu versión puede variar</span>
    </div>`;
    // Campos editables
    for (const [k, id] of [["bat", "a-bat"], ["cons", "a-cons"], ["ac", "a-ac"], ["dc", "a-dc"]]) if (document.activeElement?.id !== id) U.$("#" + id).value = a[k];
    U.$("#a-dccon").value = a.dc_con || ""; U.$("#a-accon").value = a.ac_con;
    U.$("#a-fuentes").innerHTML = f
      ? `<strong>De dónde salen los datos:</strong><ul>${f.notas.map(([t, u]) => `<li>${U.link(u, t)}</li>`).join("")}</ul><p>${U.esc(window.AUTOS_NOTA_CONECTOR)}</p>`
      : "Datos ingresados a mano. Búscalos en la ficha técnica o en el manual: batería útil (neta), consumo y potencias máximas de carga AC y DC.";
  }
  const leerCampos = () => {
    const cambios = { bat: U.val("a-bat"), cons: U.val("a-cons"), ac: U.val("a-ac"), dc: U.val("a-dc"), dc_con: U.$("#a-dccon").value, ac_con: U.$("#a-accon").value };
    if (!(cambios.bat > 0 && cambios.cons > 0 && cambios.ac > 0)) return;
    const a = MA.get();
    MA.set({ ...cambios, manual: true, nombre: a.manual ? a.nombre : a.nombre + " (ajustado)" });
  };
  ["a-bat", "a-cons", "a-ac", "a-dc"].forEach((id) => U.$("#" + id).addEventListener("change", leerCampos));
  ["a-dccon", "a-accon"].forEach((id) => U.$("#" + id).addEventListener("change", leerCampos));

  // ---------- Supuestos ----------
  const sup = { "a-p-casa": SUP.luz_casa.v, "a-p-bencina": SUP.bencina93.v, "a-rend": SUP.rend_bencina.v };
  for (const [id, v] of Object.entries(sup)) { U.$("#" + id).value = v; U.$("#" + id).addEventListener("input", calcular); }
  U.$("#a-casa-kw").addEventListener("change", calcular);
  U.$("#a-sup-fuentes").innerHTML = [
    `Luz en casa: ${SUP.luz_casa.nota} ${U.fuente("enel_bt1")}`,
    `Bencina 93: ${SUP.bencina93.nota} ${U.fuente("bencina")}`,
    `${U.sup(SUP.rend_bencina.sup)} ${SUP.rend_bencina.sup}`,
    `${U.sup(SUP.perdida_ac.sup)} ${SUP.perdida_ac.sup} ${SUP.perdida_dc.sup}`,
    `${U.sup(SUP.factor_dc.sup)} ${SUP.factor_dc.sup}`,
    `Precios públicos: mediana de la tarifa informada a la SEC en cada categoría (${U.fuente("sec", "SEC")}).`,
  ].map((t) => `<p>${t}</p>`).join("");

  function opciones() {
    const casaKw = parseFloat(U.$("#a-casa-kw").value);
    return [
      { id: "casa", nombre: "En casa", det: `${casaKw === 2.2 ? "enchufe común" : "wallbox"} ${U.num(casaKw, 1)} kW, tarifa BT1`, tipo: "AC", kw: casaKw, precio: U.val("a-p-casa") },
      { id: "v_destino", nombre: "Voltex destino", det: "AC 7,4 kW en hoteles y malls", tipo: "AC", kw: 7.4, precio: P.voltex_destino },
      { id: "v_urbano", nombre: "Voltex urbano", det: "AC 22 kW en calles y plazas", tipo: "AC", kw: 22, precio: P.voltex_urbano },
      { id: "enelx", nombre: "Enel X", det: "DC 60 kW, la más común de su red", tipo: "DC", kw: 60, precio: P.enelx, ac_alt: 22 },
      { id: "v_rapida", nombre: "Voltex rápida", det: "DC 50 kW, casi todas en la Ruta 5", tipo: "DC", kw: 50, precio: P.voltex_rapida, ac_alt: 22 },
      { id: "v_ultra", nombre: "Voltex ultra rápida", det: "DC 180 kW", tipo: "DC", kw: 180, precio: P.voltex_ultra },
      { id: "enex", nombre: "Enex / Enerlink", det: "DC 50 kW, la más común de su red", tipo: "DC", kw: 50, precio: P.enex },
    ];
  }

  function calcular() {
    const a = MA.get();
    if (!(a.bat > 0 && a.cons > 0 && a.ac > 0)) return;
    const filas = opciones().map((op) => {
      let tipo = op.tipo, kw = op.kw, nota = "";
      if (tipo === "DC" && (!a.dc || !a.dc_con)) { if (!op.ac_alt) return { op, nodisp: true }; tipo = "AC"; kw = op.ac_alt; nota = " (usa su cargador AC)"; }
      const c = MA.carga(a, { kw, tipo, precio: op.precio });
      const perd = tipo === "AC" ? MA.sup.perdAC : MA.sup.perdDC;
      return { op, c, nota, cada100: (a.cons / (1 - perd)) * op.precio };
    });
    const val = filas.filter((f) => !f.nodisp);
    const maxC = Math.max(...val.map((f) => f.c.costo)), maxH = Math.max(...val.map((f) => f.c.horas));
    const minC = Math.min(...val.map((f) => f.c.costo)), minH = Math.min(...val.map((f) => f.c.horas));
    U.$("#a-llenar-bajada").innerHTML = `Son ${U.num(a.bat * 0.7, 1)} kWh a la batería. La velocidad la limita lo que acepta tu auto, no solo el cargador: por eso a veces pagas ultra rápida y cargas lento.`;
    U.$("#a-llenar").innerHTML = `<div class="leyenda-barras"><span><i style="background:var(--tinta-2)"></i>Costo</span><span><i style="background:var(--acento)"></i>Tiempo</span></div>` +
      filas.map((f) => f.nodisp
        ? `<div class="carga-fila"><div class="nom">${f.op.nombre}<small>${f.op.det}</small></div><div class="nota">Tu auto no carga en DC.</div></div>`
        : `<div class="carga-fila"><div class="nom">${f.op.nombre}<small>${f.op.det}${f.nota} · ${U.pesos(f.op.precio)}/kWh</small></div>
          <div class="barras">
            <div class="barra-l"><span class="b" style="width:${(f.c.costo / maxC) * 100}%"></span><span class="v${f.c.costo === minC ? " mejor" : ""}">${U.pesos(f.c.costo)}</span></div>
            <div class="barra-l"><span class="b tiempo" style="width:${(f.c.horas / maxH) * 100}%"></span><span class="v${f.c.horas === minH ? " mejor" : ""}">${U.horas(f.c.horas)}</span></div>
            <div class="nota">Recibe ${U.num(f.c.kwEf, 1)} kW, limita ${f.c.limita}</div>
          </div></div>`).join("");

    const bencina = U.val("a-rend") * U.val("a-p-bencina");
    const lista = [...val.map((f) => ({ t: f.op.nombre, v: f.cada100 })), { t: "Auto a bencina", v: bencina, b: true }];
    const max = Math.max(...lista.map((x) => x.v));
    const frase = (donde, e) => { if (!Number.isFinite(e)) return ""; const d = 1 - e / bencina; return `${donde}: ${U.pct(Math.abs(d))} ${d >= 0 ? "menos" : "más"} que en bencina.`; };
    U.$("#a-100km").innerHTML = lista.map((x) => `<div class="cascada-fila"><span>${U.esc(x.t)}</span><span class="b${x.b ? " fuerte" : ""}" style="width:${(x.v / max) * 100}%"></span><span class="num">${U.pesos(x.v)}</span></div>`).join("") +
      `<p class="nota">${frase("Cargando en casa", val[0].cada100)} ${frase("En la ultra rápida de Voltex", val.find((f) => f.op.id === "v_ultra")?.cada100)} Bencina: ${U.num(U.val("a-rend"), 1)} L/100 km ${U.sup(SUP.rend_bencina.sup)} a ${U.pesos(U.val("a-p-bencina"))}/L ${U.fuente("bencina")}.</p>`;
    dondeCargar(a);
  }

  // ---------- Dónde cargar ----------
  function dondeCargar(a) {
    const region = U.$("#a-region").value;
    const cand = window.SITIOS.filter((s) => !s.hub && s.cat !== "pend" && (!region || s.region === region))
      .map((s) => { const e = MA.enSitio(a, s); return e ? { s, e, kw: e.tipo === "DC" ? Math.min(e.kw, a.dc) : Math.min(e.kw, a.ac) } : null; }).filter(Boolean);
    const item = (x) => {
      const s = x.s;
      const p = x.e.precio == null ? "precio no informado" : `${U.pesos(x.e.precio)}/kWh`;
      const op = s.grupo === "otros" ? s.operador : window.OPERADORES[s.grupo].nombre;
      return `<li><button type="button" data-id="${s.id_sec}">${U.esc(s.nombre)}</button><br><span class="nota">${U.esc(s.comuna)} · ${U.esc(op)} · ${p} · ${U.num(x.kw, 1)} kW ${x.e.tipo} para tu auto</span></li>`;
    };
    const baratos = cand.filter((x) => x.e.precio != null).sort((a, b) => a.e.precio - b.e.precio || b.kw - a.kw).slice(0, 8);
    const rapidos = [...cand].sort((a, b) => b.kw - a.kw || (a.e.precio ?? 9999) - (b.e.precio ?? 9999)).slice(0, 8);
    U.$("#a-baratos").innerHTML = baratos.map(item).join("") || "<li>Sin resultados</li>";
    U.$("#a-rapidos").innerHTML = rapidos.map(item).join("") || "<li>Sin resultados</li>";
    U.$$("#a-baratos button, #a-rapidos button").forEach((b) => b.addEventListener("click", () => {
      window.mostrarTab("mapa");
      setTimeout(() => window.MAPA.enfocar(Number(b.dataset.id)), 80);
    }));
  }
  const regiones = [...new Set(window.SITIOS.map((s) => s.region).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
  U.$("#a-region").insertAdjacentHTML("beforeend", regiones.map((r) => `<option>${U.esc(r)}</option>`).join(""));
  U.$("#a-region").addEventListener("change", calcular);

  U.$("#a-ver-mapa").addEventListener("click", () => { window.mostrarTab("mapa"); setTimeout(() => window.MAPA.verConMiAuto(), 80); });
  U.$("#a-viaje").addEventListener("click", () => { window.mostrarTab("mapa"); setTimeout(() => window.MAPA.setModo("viaje"), 80); });

  // Chip del auto en la cabecera
  function chip() {
    const a = MA.get(), f = a.manual ? null : MA.ficha(a.id);
    U.$("#chip-auto-nombre").textContent = a.nombre;
    const img = U.$("#chip-auto-img");
    if (f?.foto) { img.src = f.foto.img; img.hidden = false; } else img.hidden = true;
  }
  U.$("#chip-auto").addEventListener("click", () => window.mostrarTab("auto"));

  function todo() { galeria(); hero(); calcular(); chip(); }
  MA.on(todo);
  todo();
  window.AUTO = { calcular };
})();
