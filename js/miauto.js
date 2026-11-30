// El auto elegido, compartido por todas las pestañas (se guarda en el navegador).
// Y el cálculo de una carga, que usan Mi auto, el mapa y el planificador de viajes.

(function () {
  const CLAVE = "miauto_v1";
  const oyentes = [];
  let auto;

  function desdeFicha(id) {
    const a = window.AUTOS.find((x) => x.id === id) || window.AUTOS[0];
    return { id: a.id, nombre: a.nombre, bat: a.bat, cons: a.cons, ac: a.ac, dc: a.dc, dc_con: a.dc_con, ac_con: a.ac_con, manual: false };
  }
  try { auto = JSON.parse(localStorage.getItem(CLAVE)); } catch { auto = null; }
  if (!auto || !auto.bat) auto = desdeFicha(window.AUTOS[0].id);

  const sup = {
    perdAC: window.SUP.perdida_ac.v / 100,
    perdDC: window.SUP.perdida_dc.v / 100,
    factorDC: window.SUP.factor_dc.v / 100,
  };

  // Carga de "desde%" a "hasta%" en un cargador de kwCargador y tipo AC o DC.
  function carga(a, { kw, tipo, precio, desde = 10, hasta = 80 }) {
    const energiaBat = a.bat * Math.max(0, hasta - desde) / 100;
    if (tipo === "DC" && (!a.dc || !a.dc_con)) return null;
    const perd = tipo === "AC" ? sup.perdAC : sup.perdDC;
    const energiaCompra = energiaBat / (1 - perd);
    let kwEf, limita;
    if (tipo === "AC") { kwEf = Math.min(a.ac, kw); limita = a.ac < kw ? "el auto" : "el cargador"; }
    else {
      const porCargador = kw * 0.95, porAuto = a.dc * sup.factorDC;
      kwEf = Math.min(porCargador, porAuto); limita = porAuto < porCargador ? "el auto" : "el cargador";
    }
    return { energiaBat, energiaCompra, kwEf, limita, horas: energiaCompra / kwEf, costo: precio != null ? energiaCompra * precio : null };
  }

  // Cómo carga este auto en un sitio concreto (o null si no es compatible)
  function enSitio(a, s) {
    const dcOk = s.conectores_dc > 0 && a.dc > 0 && a.dc_con && s.conectores.includes(a.dc_con);
    if (dcOk) return { tipo: "DC", kw: s.potencia_max_kw, precio: s.precio_max };
    if (s.conectores.includes(a.ac_con)) return { tipo: "AC", kw: s.velocidad === "lenta" ? s.potencia_max_kw : 22, precio: s.velocidad === "lenta" ? s.precio_max : s.precio_min };
    return null;
  }

  window.MIAUTO = {
    get: () => ({ ...auto }),
    set(nuevo) {
      auto = { ...auto, ...nuevo };
      try { localStorage.setItem(CLAVE, JSON.stringify(auto)); } catch {}
      oyentes.forEach((f) => f(auto));
    },
    elegir(id) { this.set(desdeFicha(id)); },
    on(f) { oyentes.push(f); },
    ficha: (id) => window.AUTOS.find((x) => x.id === (id || auto.id)),
    carga, enSitio, sup,
  };
})();
