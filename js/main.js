// Pestañas, pie con la fecha de los datos y lista de fuentes.

(function () {
  const botones = U.$$(".pestanas button");
  function mostrar(tab, push = true) {
    if (!U.$("#tab-" + tab)) tab = "mapa";
    botones.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === tab)));
    U.$$(".tab").forEach((s) => { s.hidden = s.id !== "tab-" + tab; });
    if (tab === "mapa" && window.MAPA) setTimeout(() => window.MAPA.invalidar(), 30);
    if (tab === "negocio" && window.NEGOCIO) window.NEGOCIO.calcularCargador();
    if (push) history.replaceState(null, "", "#" + tab);
    window.scrollTo({ top: 0 });
  }
  botones.forEach((b) => b.addEventListener("click", () => mostrar(b.dataset.tab)));
  window.mostrarTab = mostrar;
  const inicial = location.hash.slice(1);
  if (inicial) mostrar(inicial, false);

  const m = window.META || {};
  const fecha = m.descargado_chile || m.descargado || "s/i";
  const vOper = window.SITIOS.filter((s) => s.grupo === "voltex" && s.cat !== "pend").length;
  U.$("#pie-datos").innerHTML = `Datos: ${U.fuente("sec", "SEC, plataforma de interoperabilidad")}, descargados el ${U.esc(fecha)} (hora de Chile). ${U.num(m.total)} registros, ${U.num(window.SITIOS.length)} sitios tras juntar ${window.DUPLICADOS} duplicados. Mapa: OpenStreetMap. Para actualizar: <code>node scripts/actualizar_datos.mjs</code>. Análisis personal, sin relación con Copec Voltex.`;
  U.$("#fuentes-meta").innerHTML = `<p>Datos de cargadores: ${U.fuente("sec", "plataforma de interoperabilidad de la SEC")} (<code>cargadorespublicos.cl/api/data</code>), descargados el ${U.esc(fecha)}. ${U.num(m.total)} registros públicos; ${U.num(window.SITIOS.length)} sitios después de juntar duplicados. El estado de cada cargador es una foto de ese momento.</p>
    <p>Carreteras y estaciones Copec: ${U.esc(window.CONTEXTO?.meta?.rutas || "")}; ${U.esc(window.CONTEXTO?.meta?.copec || "")} Generado el ${U.esc(window.CONTEXTO?.meta?.generado || "")} con <code>node scripts/actualizar_contexto.mjs</code>.</p>`;
  U.$("#fuentes-alcance").innerHTML = `Solo carga de acceso público. No están los electroterminales de buses (Voltex se adjudicó seis para unos 559 buses, ${U.fuente("dtpm", "Reporte Minero")}), ni las faenas mineras (Codelco, 94 puntos, ${U.fuente("codelco", "Portal Minero")}), ni los cargadores privados de empresas. Voltex dice tener 2.399 puntos de carga en total (${U.fuente("forbes", "Forbes")}); en estos datos tiene ${vOper} sitios públicos operando.`;
  U.$("#fuentes-fotos").innerHTML = window.AUTOS.filter((a) => a.foto).map((a) => `<li>${U.esc(a.nombre)}: foto de ${U.esc(a.foto.autor)}, <a href="${a.foto.pagina}" target="_blank" rel="noopener">${U.esc(a.foto.licencia)}, Wikimedia Commons</a>${a.foto.nota ? ". " + U.esc(a.foto.nota) : ""}.</li>`).join("");
  U.$("#fuentes-lista").innerHTML = Object.values(window.F).map((f) => `<li><a href="${f.u}" target="_blank" rel="noopener">${U.esc(f.t)}</a></li>`).join("");
})();
