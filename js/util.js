// Utilidades de formato y DOM (formato chileno: punto de miles, coma decimal).

const U = {
  $(sel, raiz = document) { return raiz.querySelector(sel); },
  $$(sel, raiz = document) { return [...raiz.querySelectorAll(sel)]; },

  num(x, dec = 0) {
    if (x == null || !Number.isFinite(x)) return "s/i";
    return x.toLocaleString("es-CL", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  },
  pesos(x, dec = 0) {
    if (x == null || !Number.isFinite(x)) return "s/i";
    return (x < 0 ? "-$" : "$") + U.num(Math.abs(x), dec);
  },
  // Millones de pesos: "$12,3 millones"
  mm(x, dec = 1) {
    if (x == null || !Number.isFinite(x)) return "s/i";
    const v = x / 1e6;
    if (Math.abs(v) >= 1000) return (x < 0 ? "-$" : "$") + U.num(Math.abs(v) / 1000, 2) + " mil millones";
    return (x < 0 ? "-$" : "$") + U.num(Math.abs(v), dec) + " millones";
  },
  pct(x, dec = 0) { return Number.isFinite(x) ? U.num(x * 100, dec) + "%" : "s/i"; },
  horas(h) {
    if (!Number.isFinite(h) || h < 0) return "s/i";
    if (h === 0) return "0 min";
    if (h < 1) return Math.round(h * 60) + " min";
    const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return mm === 60 ? `${hh + 1} h` : mm ? `${hh} h ${mm} min` : `${hh} h`;
  },
  esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  },
  // Lee un número de un input aceptando coma decimal
  val(el) {
    if (typeof el === "string") el = document.getElementById(el);
    const v = parseFloat(String(el.value).replace(",", "."));
    return Number.isFinite(v) ? v : 0;
  },
  mediana(arr) {
    const a = arr.filter(Number.isFinite).sort((x, y) => x - y);
    if (!a.length) return null;
    const m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  },
  prom(arr) {
    const a = arr.filter(Number.isFinite);
    return a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  },
  suma(arr, f = (x) => x) { return arr.reduce((s, x) => s + (f(x) || 0), 0); },
  // Enlace a una fuente de window.F
  fuente(k, texto = "Fuente") {
    const f = window.F[k];
    if (!f) return "";
    return `<a class="fuente" href="${f.u}" target="_blank" rel="noopener" title="${U.esc(f.t)}">${U.esc(texto)}</a>`;
  },
  link(u, t) { return u ? `<a class="fuente" href="${u}" target="_blank" rel="noopener">${U.esc(t)}</a>` : U.esc(t); },
  sup(texto) { return `<span class="supuesto" title="${U.esc(texto)}">supuesto</span>`; },
};
window.U = U;
