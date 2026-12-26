// Demo · Reglas del negocio, iguales a panel/revision.py y panel/contrato.py.
// pruebas/paridad.js comprueba que las dos versiones den el mismo resultado: si cambias una, cambia la otra.
window.REGLAS = (function () {
  const T = window.PANEL_TEXTOS;

  // ---------- contrato.py ----------
  const U = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
  const D = ["", "", "", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
  const C = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const cientos = (n) => {
    if (n === 100) return "cien";
    const r = n % 100;
    return [C[Math.floor(n / 100)], r >= 30 ? D[Math.floor(r / 10)] + (r % 10 ? " y " + U[r % 10] : "") : U[r]].filter(Boolean).join(" ");
  };
  // «uno» pierde la o delante de mil, millones y pesos
  const apocopar = (t) => (t.endsWith("veintiuno") ? t.slice(0, -9) + "veintiún" : t.endsWith("uno") ? t.slice(0, -1) : t);
  const miles = (n) => (n === 1 ? "mil" : n ? apocopar(cientos(n)) + " mil" : "");
  function enLetras(n) {
    if (n === 0) return "cero pesos";
    const m = Math.floor(n / 1e6), resto = n % 1e6, p = [];
    if (m === 1) p.push("un millón");
    else if (m) p.push([miles(Math.floor(m / 1000)), apocopar(cientos(m % 1000))].filter(Boolean).join(" ") + " millones");
    p.push(miles(Math.floor(resto / 1000)), apocopar(cientos(resto % 1000)));
    return p.filter(Boolean).join(" ") + " " + (m && !resto ? "de pesos" : n === 1 ? "peso" : "pesos");
  }
  const pesos = (n) => "$" + String(n).replace(/\B(?=(\d{3})+$)/g, ".");
  const fechaLarga = (iso) => { const [a, m, d] = iso.split("-"); return `${+d} de ${MESES[m - 1]} de ${a}`; };

  function contratoCompra(numero, fecha, negocio, vendedor, equipo, anexo, valor, medio) {
    const forma = medio === "Efectivo" ? "en efectivo" : "mediante " + (["Transferencia", "Tarjeta", "Otro medio"].includes(medio) ? medio.toLowerCase() : medio);
    const datos = {
      cosa: equipo.nombre + (equipo.capacidad ? ` de ${equipo.capacidad}` : "") + (equipo.color ? `, color ${equipo.color}` : ""),
      imeis: [equipo.imei, equipo.imei2].filter(Boolean).join(" y "), serie: equipo.serie ? ` y número de serie ${equipo.serie}` : "",
      valor: pesos(valor), letras: enLetras(valor), forma, razon: negocio.razon, contacto: negocio.correo || negocio.telefono || negocio.direccion,
      ciudad: negocio.ciudad, fecha: fechaLarga(fecha),
    };
    const rep = negocio.representante ? `, representada por ${negocio.representante}` + (negocio.docRepresentante ? `, identificado(a) con ${negocio.docRepresentante}` : "") : "";
    return {
      tipo: "contrato", numero, fecha, titulo: "Contrato de compraventa de equipo móvil usado",
      partes: [
        { rol: "EL VENDEDOR", texto: `${vendedor.nombre}, identificado(a) con ${vendedor.tipoDoc} n.º ${vendedor.documento}${vendedor.expedida ? ` expedida en ${vendedor.expedida}` : ""}, con domicilio en ${vendedor.direccion}, ${vendedor.ciudad}, teléfono ${vendedor.telefono}${vendedor.correo ? ` y correo ${vendedor.correo}` : ""}.` },
        { rol: "LA COMPRADORA", texto: `${negocio.razon}, identificada con NIT o cédula ${negocio.nit}${rep}, con domicilio en ${negocio.direccion}, ${negocio.ciudad}.` },
      ],
      clausulas: T.clausulas.map((c) => ({ titulo: c.titulo, texto: c.texto.replace(/\{(\w+)\}/g, (_, k) => datos[k]) })),
      anexo, equipo, negocio, tercero: vendedor, valor, letras: enLetras(valor), medio,
    };
  }
  const comprobanteVenta = (numero, fecha, negocio, cliente, items, total, medio, garantia, notas) =>
    ({ tipo: "venta", numero, fecha, titulo: "Comprobante de venta", negocio, tercero: cliente, items, valor: total, letras: enLetras(total), medio, garantia, notas });

  // ---------- revision.py ----------
  function imeiValido(v) {
    if (!/^\d{15}$/.test(v || "") || !/[1-9]/.test(v)) return false;
    return [...v].reverse().reduce((s, c, i) => { const n = c * (i % 2 ? 2 : 1); return s + (n > 9 ? n - 9 : n); }, 0) % 10 === 0;
  }
  const piezasApple = (inf) => (inf ? (inf.historialApple || []).filter((p) => T.piezas[p]) : Object.keys(T.piezas));
  function bateria(e) {
    if (e.revision.capacidadMaxima) return [e.revision.capacidadMaxima, false];
    const x = e.informe?.bateria?.saludEstimada;
    return x ? [x, true] : [null, false];
  }
  const piezasCambiadas = (e) => Object.entries(T.piezas).map(([k, n]) => [k, n, e.revision.piezas?.[k]]).filter(([, , v]) => ["genuina", "usada", "desconocida", "pendiente"].includes(v));
  function limiteCiclos(tipo) {
    const m = /^iPhone(\d+),(\d+)$/.exec(tipo || "");
    return m ? (+m[1] >= 16 || (+m[1] === 15 && +m[2] >= 4) ? 1000 : 500) : null;
  }
  const VEREDICTO = {
    nada: ["ok", "Sin cambio registrado por Apple", "No aparece en Piezas e historial de servicio."],
    genuina: ["warn", "Cambiada, pieza genuina", "Apple registra un reemplazo con pieza original."],
    usada: ["warn", "Cambiada, viene de otro iPhone", "Es una pantalla de Apple que ya fue usada."],
    desconocida: ["bad", "Cambiada, no reconocida por Apple", "No es genuina o no funciona como se espera."],
    pendiente: ["bad", "Reparación sin terminar", "Apple no pudo verificar la pantalla."],
  };
  function pantalla(e) {
    const [nivel, estado, detalle] = e.informe && !piezasApple(e.informe).includes("pantalla")
      ? ["warn", "La debe revisar el técnico", "Este modelo o su versión de iOS no muestra si la pantalla fue cambiada."]
      : VEREDICTO[e.revision.piezas?.pantalla] || ["warn", "Falta confirmarla en el iPhone", "El cable no puede decirlo: mira Ajustes › General › Información y anótalo en Piezas."];
    return { nivel, estado, detalle };
  }

  function analizar(e) {
    const inf = e.informe, rev = e.revision, hallazgos = [], add = (nivel, titulo, detalle = "") => hallazgos.push({ nivel, titulo, detalle });
    if (inf) {
      (inf.anterior?.cambios || []).forEach((c) => add("bad", `${c.label}: el número de la pieza cambió`, `En el escaneo anterior era ${c.antes} y ahora es ${c.ahora}.`));
      const est = inf.estado || {}, origen = inf.equipo?.origen || "";
      if (est.activacion && est.activacion !== "Activated") add("bad", "El equipo no está activado", `El iPhone reporta: ${est.activacion}.`);
      if (est.supervisado) add("bad", "Equipo administrado por una empresa", "Una organización puede controlarlo o bloquearlo a distancia.");
      if (/^(Reemplazo|Equipo de demo|Reacond)/.test(origen)) add("warn", origen, "Según la primera letra del número de modelo.");
      const ciclos = inf.bateria?.ciclos ?? null, limite = limiteCiclos(inf.equipo?.tipo);
      if (ciclos !== null && limite && ciclos > limite) add("warn", `${ciclos} ciclos de batería`, `Apple la diseñó para conservar el 80 % a los ${limite} ciclos.`);
    }
    const p = pantalla(e);
    add(p.nivel, `Pantalla: ${p.estado[0].toLowerCase()}${p.estado.slice(1)}`, p.detalle);
    piezasCambiadas(e).forEach(([k, n, v]) => k !== "pantalla" && add(["desconocida", "pendiente"].includes(v) ? "bad" : "warn", `${n}: ${T.historial[v]}`));

    const [salud, estimada] = bateria(e);
    if (salud) add(salud < 80 ? "bad" : salud < 85 ? "warn" : "ok", `Batería al ${salud} %${estimada ? " (estimado)" : ""}`, salud < 80 ? "Apple recomienda cambiarla por debajo del 80 %." : "");
    else add("warn", "Batería: falta la capacidad", "Mírala en Ajustes › Batería y anótala.");

    const pruebas = rev.pruebas || {}, faltan = [];
    for (const [k, n] of Object.entries(T.pruebas)) {
      const r = pruebas[k] || {};
      if (["warn", "bad"].includes(r.s)) add(r.s, `${n}: ${r.s === "bad" ? "falla" : "con detalle"}`, r.nota || "");
      if (!r.s) faltan.push(n);
    }
    if (!faltan.length && Object.keys(T.pruebas).every((k) => pruebas[k].s === "ok")) add("ok", "Las 12 pruebas funcionan bien");

    if (rev.buscarApagado) add("ok", "Buscar mi iPhone: desactivado", "Confirmado a mano en el equipo.");
    else if (inf?.estado?.buscar === true) add("bad", "Buscar mi iPhone está activado", "El dueño debe cerrar sesión en iCloud o el equipo quedará bloqueado.");
    else add("warn", "Buscar mi iPhone: falta confirmarlo", "Revisa en Ajustes que el dueño haya cerrado sesión en iCloud.");
    if (rev.imeiLimpio) add("ok", "IMEI sin reporte de hurto o extravío", "Consultado a mano en imeicolombia.com.co.");
    else add("warn", "IMEI: falta consultarlo", "El iPhone no sabe si tiene reporte.");

    const si = (l) => l.filter(([c]) => c).map(([, t]) => t);
    const faltaCompra = si([
      [!imeiValido(e.imei), "Un IMEI válido de 15 dígitos"], [!rev.imeiLimpio, "Consultar el IMEI en imeicolombia.com.co"],
      [!rev.buscarApagado, "Confirmar que Buscar mi iPhone está desactivado"],
      [piezasApple(inf).includes("pantalla") && !rev.piezas?.pantalla, "Anotar qué dice Ajustes sobre la pantalla"],
      [faltan.length, "Hacer las pruebas que faltan: " + faltan.join(", ")],
    ]);
    const faltaPublicar = si([
      [!e.modelo, "Elegir el modelo del catálogo"], [e.color == null, "Elegir el color"], [!e.capacidad, "Elegir la capacidad"], [!salud, "Anotar la capacidad de la batería"],
      [!e.calidad, "Elegir la calificación A, B o C"], [!e.precio, "Poner el precio de venta"], [faltan.length, "Terminar las 12 pruebas"],
      [!e.archivos.some((f) => f.tipo === "foto" && f.publica), "Subir al menos una foto para la página"],
    ]);
    const orden = { bad: 0, warn: 1, ok: 2 };
    hallazgos.sort((a, b) => orden[a.nivel] - orden[b.nivel]);
    return { hallazgos, pantalla: p, salud, saludEstimada: estimada, faltaCompra, faltaPublicar };
  }

  function estadoParaContrato(e) {
    const rev = e.revision, [salud, estimada] = bateria(e), ciclos = e.informe?.bateria?.ciclos ?? null;
    const l = [["Batería", (salud ? `${salud} % de capacidad${estimada ? " (estimado)" : ""}` : "capacidad no disponible") + (ciclos !== null ? `, ${ciclos} ciclos` : "")]];
    piezasApple(e.informe).forEach((k) => rev.piezas?.[k] && l.push([`${T.piezas[k]} (historial de Apple)`, T.historial[rev.piezas[k]]]));
    for (const [k, n] of Object.entries(T.pruebas)) {
      const r = rev.pruebas?.[k] || {};
      l.push([n, ({ ok: "funciona bien", warn: "con detalle", bad: "falla" }[r.s] || "sin probar") + (r.nota && r.s !== "ok" ? `: ${r.nota}` : "")]);
    }
    (rev.defectos || []).forEach((d) => l.push([`Detalle físico (${d.view === "front" ? "pantalla / frente" : "parte trasera / marco"})`, d.title + (d.desc ? `. ${d.desc}` : "")]));
    if (!rev.defectos?.length) l.push(["Estado físico", "sin detalles visibles"]);
    return l;
  }

  return { enLetras, pesos, contratoCompra, comprobanteVenta, imeiValido, piezasCambiadas, analizar, estadoParaContrato };
})();
