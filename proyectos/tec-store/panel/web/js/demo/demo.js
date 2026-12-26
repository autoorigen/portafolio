// Demo · Hace en el navegador lo que en el panel real hace panel/datos.py. No envía nada a ningún servidor.
// Los datos son inventados y viven en esta pestaña: se borran al cerrarla o con «Reiniciar demo».
(function () {
  const { esc } = PANEL, R = REGLAS, T = PANEL_TEXTOS, CLAVE = "tec-panel-demo", PRIMER_SKU = 2001;
  const copia = (x) => structuredClone(x), falla = (t) => { throw new Error(t); };
  let S, codigo = null, reloj = null; // reloj: fecha simulada mientras se cargan los ejemplos

  const vacio = () => ({ dentro: false, cuentas: {}, negocio: {}, equipos: [], compras: [], ventas: [], movimientos: [], archivos: [], usuarios: [{ id: 1, nombre: "Administrador demo", telefono: "573000000000" }], registro: [] });
  const guardar = () => { try { sessionStorage.setItem(CLAVE, JSON.stringify(S)); } catch { /* sin espacio o bloqueado: sigue en memoria */ } };

  const hoy = () => PANEL.dia(reloj ? new Date(reloj) : new Date());
  const ahora = () => (reloj ? new Date(reloj) : new Date()).toISOString();
  const id = (t) => (S.cuentas["id_" + t] = (S.cuentas["id_" + t] || 0) + 1);
  const siguiente = (k, pre, primero = 1) => { S.cuentas[k] = (S.cuentas[k] ?? primero - 1) + 1; return `${pre}-${String(S.cuentas[k]).padStart(4, "0")}`; };
  const anotar = (accion) => S.registro.unshift({ fecha: ahora(), usuario: S.usuarios[0].nombre, accion });
  const buscar = (l, i, t) => l.find((x) => x.id === +i) || falla(t);

  // ---------- validación ----------
  const txt = (v, campo, max = 120, oblig) => { v = typeof v === "string" ? v.trim() : ""; if (oblig && !v) falla(`Falta: ${campo}.`); if (v.length > max) falla(`${campo}: máximo ${max} caracteres.`); return v; };
  const entero = (v, campo, min = 1, max = 1e10) => (Number.isInteger(v) && v >= min && v <= max ? v : falla(`${campo}: valor no válido.`));
  const fechaOk = (v) => (!/^\d{4}-\d\d-\d\d$/.test(v || "") ? falla("La fecha no es válida.") : v > hoy() ? falla("La fecha no puede ser futura.") : v);
  const unoDe = (v, l, campo) => (l.includes(v) ? v : falla(`${campo}: opción no válida.`));
  function persona(d = {}, compra) {
    const p = { nombre: txt(d.nombre, "Nombre", 100, true), tipoDoc: unoDe(d.tipoDoc, T.documentos, "Tipo de documento"), documento: txt(d.documento, "Número de documento", 25, true) };
    for (const [k, n, m] of [["expedida", "Lugar de expedición", 60], ["direccion", "Dirección", 120], ["ciudad", "Ciudad", 60], ["telefono", "Teléfono", 25], ["correo", "Correo", 100]]) p[k] = txt(d[k], n, m, compra && ["direccion", "ciudad", "telefono"].includes(k));
    return p;
  }

  // ---------- equipos ----------
  const suma = (l) => l.reduce((s, x) => s + x.valor, 0);
  const vivos = () => S.movimientos.filter((m) => !m.anulado);
  const costo = (i) => suma(vivos().filter((m) => m.equipo_id === i && m.tipo === "egreso"));
  function equipo(i) {
    const e = copia(buscar(S.equipos, i, "Ese equipo no existe."));
    e.archivos = S.archivos.filter((a) => a.equipo_id === e.id).map(({ datos, ...a }) => a);
    e.analisis = R.analizar(e); e.costo = costo(e.id);
    e.compras = S.compras.filter((c) => c.equipo_id === e.id).reverse().map(({ id, numero, fecha, valor, anulada }) => ({ id, numero, fecha, valor, anulada }));
    e.ventas = S.ventas.filter((v) => v.equipos.includes(e.id)).reverse().map(({ id, numero, fecha, total, anulada }) => ({ id, numero, fecha, total, anulada }));
    return e;
  }
  const fila = (i) => buscar(S.equipos, i, "Ese equipo no existe.");
  function crear(d) {
    const e = { id: id("equipo"), sku: siguiente("sku", "U", PRIMER_SKU), estado: "revision", nombre: "", modelo: null, color: null, color_nombre: null, capacidad: null, imei: null, imei2: null, serie: null, informe: null, revision: {}, calidad: null, notas: "", precio: null, creado: ahora(), ...d };
    S.equipos.push(e); anotar(`Creó la revisión ${e.sku} (${e.nombre})`);
    return e.id;
  }
  function imeiManual(v) {
    const n = txt(v, "IMEI", 30).replace(/\D/g, "");
    if (n && !R.imeiValido(n)) falla("El IMEI no es válido. Marca *#06# en el teléfono y cópialo completo (15 dígitos).");
    return n || null;
  }
  function guardarEquipo(i, d) {
    const e = fila(i);
    if (["vendido", "descartado"].includes(e.estado)) falla("Este equipo ya está cerrado y no se puede cambiar.");
    if (d.precio != null) entero(d.precio, "Precio");
    if (e.estado === "revision" && !e.informe) { e.imei = imeiManual(d.imei); e.serie = txt(d.serie, "Número de serie", 20) || null; }
    for (const k of ["modelo", "color_nombre", "capacidad", "calidad"]) e[k] = d[k] || null;
    Object.assign(e, { color: d.color ?? null, precio: d.precio ?? null, notas: txt(d.notas, "Descripción", 400), revision: copia(d.revision || {}) });
    const falta = equipo(i).analisis.faltaPublicar;
    if (e.estado === "publicado" && falta.length) falla(`El equipo está en la página: ${falta.join("; ")}. Corrígelo o retíralo primero.`);
  }

  // ---------- compras, ventas y documentos ----------
  const negocio = () => (["razon", "nit", "direccion", "ciudad"].every((k) => S.negocio[k]) ? S.negocio : falla("Primero completa en Ajustes los datos del negocio: nombre o razón social, NIT o cédula, dirección y ciudad."));
  const mover = (d) => S.movimientos.push({ id: id("movimiento"), equipo_id: null, compra_id: null, venta_id: null, anulado: null, usuario: S.usuarios[0].nombre, ...d });
  function comprar(d) {
    const e = equipo(d.equipo_id);
    if (e.estado !== "revision") falla("Este equipo ya fue comprado o está cerrado.");
    if (e.analisis.faltaCompra.length) falla(`Antes de comprar falta: ${e.analisis.faltaCompra.join("; ")}.`);
    const n = negocio(), v = persona(d.vendedor, true), valor = entero(d.valor, "Valor de la compra"), medio = unoDe(d.medio, T.medios, "Medio de pago"), fecha = fechaOk(d.fecha);
    const numero = d.previa ? "BORRADOR" : siguiente("compra", "C"), anexo = [...R.estadoParaContrato(e), ["Accesorios entregados", e.revision.accesorios || "ninguno"]];
    const documento = copia(R.contratoCompra(numero, fecha, n, v, { sku: e.sku, nombre: e.nombre, capacidad: e.capacidad, color: e.color_nombre, imei: e.imei, imei2: e.imei2, serie: e.serie }, anexo, valor, medio));
    if (d.previa) return { documento };
    const c = { id: id("compra"), numero, equipo_id: e.id, fecha, valor, documento, anulada: null };
    S.compras.push(c); mover({ fecha, tipo: "egreso", categoria: "Compra de equipos", descripcion: `${e.nombre} · ${e.sku}`, valor, medio, equipo_id: e.id, compra_id: c.id });
    fila(e.id).estado = "comprado"; anotar(`Compró ${e.sku} por ${R.pesos(valor)} (${numero})`);
    return { id: c.id, numero };
  }
  function vender(d) {
    const n = negocio(), cliente = persona(d.cliente, false), medio = unoDe(d.medio, T.medios, "Medio de pago"), fecha = fechaOk(d.fecha), garantia = entero(d.garantia, "Meses de garantía", 0, 36), equipos = [];
    const items = (d.items || []).map((x) => {
      const valor = entero(x.valor, "Valor"), cantidad = entero(x.cantidad ?? 1, "Cantidad", 1, 999);
      if (!x.equipo_id) return { descripcion: txt(x.descripcion, "Descripción", 120, true), detalle: "", informado: "", cantidad, valor };
      const e = equipo(x.equipo_id);
      if (!["comprado", "publicado"].includes(e.estado) || equipos.includes(e.id)) falla(`${e.sku} no está disponible para la venta.`);
      equipos.push(e.id);
      const avisos = [...R.piezasCambiadas(e).map(([, nom, v]) => `${nom}: ${T.historial[v]}`), ...Object.entries(e.revision.pruebas || {}).filter(([, r]) => r.s !== "ok").map(([k, r]) => `${T.pruebas[k]}: ${r.nota || "con detalle"}`), ...(e.revision.defectos || []).map((q) => q.title)];
      return { descripcion: [e.nombre, e.capacidad, e.color_nombre, "(usado)"].filter(Boolean).join(" "), detalle: [`IMEI ${e.imei}${e.imei2 ? ` y ${e.imei2}` : ""}`, e.serie && `Serie ${e.serie}`].filter(Boolean).join(" · "), informado: avisos.join("; "), cantidad: 1, valor, equipo_id: e.id };
    });
    if (!items.length) falla("Agrega al menos un equipo o producto.");
    const total = entero(items.reduce((s, x) => s + x.valor * x.cantidad, 0), "Total"), numero = d.previa ? "BORRADOR" : siguiente("venta", "V");
    const documento = copia(R.comprobanteVenta(numero, fecha, n, cliente, items, total, medio, garantia, txt(d.notas, "Notas", 300)));
    if (d.previa) return { documento };
    const v = { id: id("venta"), numero, fecha, total, documento, equipos, anulada: null };
    S.ventas.push(v); mover({ fecha, tipo: "ingreso", categoria: "Venta", descripcion: items.map((x) => x.descripcion).join(", ").slice(0, 200), valor: total, medio, venta_id: v.id });
    equipos.forEach((i) => { fila(i).estado = "vendido"; }); anotar(`Vendió ${numero} por ${R.pesos(total)}`);
    return { id: v.id, numero };
  }
  function anular(tabla, i, d) {
    const motivo = txt(d.motivo, "Motivo", 200, true), f = S[tabla].find((x) => x.id === +i);
    if (!f || f.anulada) falla("Ese documento no existe o ya está anulado.");
    if (tabla === "compras") {
      const e = fila(f.equipo_id);
      if (!["comprado", "publicado"].includes(e.estado)) falla("El equipo ya se vendió. Anula primero la venta.");
      e.estado = "revision";
      S.movimientos.forEach((m) => { if (m.compra_id === f.id) m.anulado = motivo; else if (m.equipo_id === e.id) m.equipo_id = null; });
    } else {
      f.equipos.forEach((x) => { fila(x).estado = "comprado"; });
      S.movimientos.forEach((m) => { if (m.venta_id === f.id) m.anulado = motivo; });
    }
    f.anulada = motivo; anotar(`Anuló ${f.numero}: ${motivo}`);
    return { ok: true };
  }
  const documentos = () => [...S.compras.map((c) => ["compra", c, c.valor]), ...S.ventas.map((v) => ["venta", v, v.total])].map(([tipo, f, valor]) => ({ id: f.id, tipo, numero: f.numero, fecha: f.fecha, valor, anulada: f.anulada, tercero: f.documento.tercero.nombre, detalle: tipo === "compra" ? f.documento.equipo.nombre : f.documento.items.map((x) => x.descripcion).join(", ") }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);

  // ---------- finanzas ----------
  const entre = (a, b) => (m) => m.fecha >= a && m.fecha <= b;
  const movimientos = (a, b) => S.movimientos.filter(entre(a, b)).sort((x, y) => y.fecha.localeCompare(x.fecha) || y.id - x.id).map((m) => ({ ...m, sku: m.equipo_id ? fila(m.equipo_id).sku : null }));
  function anotarMovimiento(d) {
    const tipo = unoDe(d.tipo, ["ingreso", "egreso"], "Tipo"), categoria = unoDe(d.categoria, tipo === "ingreso" ? T.ingresos : T.egresos, "Categoría"), valor = entero(d.valor, "Valor");
    if (d.equipo_id && categoria !== T.repuestos) falla("Solo los repuestos se cargan al costo de un equipo.");
    if (d.equipo_id && ["revision", "descartado"].includes(fila(d.equipo_id).estado)) falla("Ese equipo no se ha comprado.");
    mover({ fecha: fechaOk(d.fecha), tipo, categoria, descripcion: txt(d.descripcion, "Descripción", 200) || categoria, valor, medio: unoDe(d.medio, T.medios, "Medio de pago"), equipo_id: d.equipo_id || null });
    anotar(`Anotó ${tipo} de ${R.pesos(valor)}: ${categoria}`);
    return { ok: true };
  }
  function finanzas({ desde, hasta }) {
    if (desde > hasta) falla("La fecha inicial es posterior a la final.");
    const l = vivos(), r = l.filter(entre(desde, hasta)), propio = (m) => !T.capital.includes(m.categoria);
    const compras = suma(r.filter((m) => m.compra_id)), ventas = suma(r.filter((m) => m.venta_id));
    const dentro = (t) => S[t].filter((x) => !x.anulada && entre(desde, hasta)(x));
    const costoVendido = dentro("ventas").flatMap((v) => v.equipos).reduce((s, i) => s + costo(i), 0);
    // Los repuestos de un equipo cuentan en su costo, no otra vez como gasto.
    const gastos = suma(r.filter((m) => m.tipo === "egreso" && !m.compra_id && !m.equipo_id && propio(m))), otrosIngresos = suma(r.filter((m) => m.tipo === "ingreso" && !m.venta_id && propio(m)));
    const [a, m] = hasta.split("-").map(Number);
    const meses = Array.from({ length: 12 }, (_, i) => { const mes = PANEL.dia(new Date(a, m - 12 + i, 1)).slice(0, 7), x = l.filter((q) => q.fecha.startsWith(mes)); return { mes, compras: suma(x.filter((q) => q.compra_id)), ventas: suma(x.filter((q) => q.venta_id)) }; });
    const inv = S.equipos.filter((e) => ["comprado", "publicado"].includes(e.estado));
    const caja = Object.fromEntries(T.medios.map((k) => [k, l.filter((x) => x.medio === k).reduce((s, x) => s + (x.tipo === "ingreso" ? x.valor : -x.valor), 0)]).filter(([, v]) => v));
    return { compras, numCompras: dentro("compras").length, ventas, numVentas: dentro("ventas").length, costoVendido, margen: ventas - costoVendido, gastos, otrosIngresos, ganancia: ventas - costoVendido + otrosIngresos - gastos,
      inventario: inv.reduce((s, e) => s + costo(e.id), 0), numInventario: inv.length, caja, totalCaja: Object.values(caja).reduce((s, v) => s + v, 0), meses, movimientos: movimientos(desde, hasta) };
  }
  function csv({ desde, hasta }) {
    const celda = (v) => { let t = String(v ?? ""); if (typeof v === "string" && /^[=+\-@\t]/.test(t)) t = "'" + t; return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
    const filas = [["Fecha", "Tipo", "Categoría", "Descripción", "Equipo", "Medio", "Valor", "Anulado"], ...movimientos(desde, hasta).map((m) => [m.fecha, m.tipo, m.categoria, m.descripcion, m.sku, m.medio, m.valor, m.anulado])];
    return "data:text/csv;charset=utf-8," + encodeURIComponent("\ufeff" + filas.map((f) => f.map(celda).join(";")).join("\r\n"));
  }

  // ---------- fotos ----------
  async function subir(i, q, archivo) {
    const e = fila(i);
    if (q.tipo === "foto" && ["vendido", "descartado"].includes(e.estado)) falla("Este equipo ya está cerrado.");
    let im;
    try { im = await createImageBitmap(archivo); } catch { falla("En la demo solo se pueden subir imágenes JPG, PNG o WebP."); }
    const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement("canvas");
    c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
    S.archivos.push({ id: id("archivo"), equipo_id: e.id, tipo: q.tipo, titulo: q.nombre || "Foto", publica: q.tipo === "foto" ? 1 : 0, datos: c.toDataURL("image/jpeg", 0.8) });
    return equipo(i);
  }
  const conFoto = (e) => { if (e.estado === "publicado" && !S.archivos.some((a) => a.equipo_id === e.id && a.tipo === "foto" && a.publica)) falla("El equipo está en la página y necesita al menos una foto visible."); };

  // ---------- rutas: las mismas de panel/servidor.py ----------
  const LEER = {
    escaner: () => ({ usbmuxd: true, equipos: ["demo"] }),
    equipos: () => ({ equipos: S.equipos.map((f) => { const e = equipo(f.id), a = S.archivos.find((x) => x.equipo_id === e.id && x.tipo === "foto" && !x.ejemplo); return { ...e, foto: a ? a.id : null, pantalla: e.analisis.pantalla, salud: e.analisis.salud }; }).reverse() }),
    "equipos/#": (i) => equipo(i),
    documentos: () => ({ documentos: documentos() }),
    "compras/#": (i) => buscar(S.compras, i, "Ese documento no existe."),
    "ventas/#": (i) => buscar(S.ventas, i, "Ese documento no existe."),
    finanzas: (_, q) => finanzas(q),
    ajustes: () => ({ negocio: S.negocio, usuarios: S.usuarios, yo: 1, whatsapp: {}, registro: S.registro.slice(0, 60) }),
  };
  const HACER = {
    escaner: async () => { if (!reloj) await new Promise((ok) => setTimeout(ok, 1400)); return equipo(crear(DEMO_EJEMPLOS.lectura(S.cuentas.lectura = (S.cuentas.lectura || 0) + 1))); },
    equipos: (_, d) => {
      const nombre = txt(d.nombre, "Modelo", 60, true), imei = imeiManual(d.imei), ya = imei && S.equipos.find((e) => e.imei === imei && !["vendido", "descartado"].includes(e.estado));
      if (ya) falla(`Ese IMEI ya está en el panel como ${ya.sku}.`);
      return equipo(crear({ nombre, imei }));
    },
    "equipos/#": (i, d) => { guardarEquipo(i, d); return equipo(i); },
    "equipos/#/publicar": (i) => {
      const e = equipo(i);
      if (e.estado !== "comprado") falla("Solo se publica un equipo comprado y disponible.");
      if (e.analisis.faltaPublicar.length) falla(`Para publicarlo falta: ${e.analisis.faltaPublicar.join("; ")}.`);
      fila(i).estado = "publicado"; anotar(`Publicó ${e.sku}`); return equipo(i);
    },
    "equipos/#/retirar": (i) => { if (fila(i).estado !== "publicado") falla("Ese equipo no está en la página."); fila(i).estado = "comprado"; anotar(`Retiró de la página ${fila(i).sku}`); return equipo(i); },
    "equipos/#/descartar": (i) => { if (fila(i).estado !== "revision") falla("Solo se descarta un equipo que no se compró."); fila(i).estado = "descartado"; anotar(`Descartó ${fila(i).sku}`); return equipo(i); },
    "equipos/#/carpeta": () => falla("En el panel real aquí se abre la carpeta del equipo con sus fotos."),
    "archivos/#": (i, d) => { const a = buscar(S.archivos, i, "Ese archivo no existe."); a.publica = d.publica ? 1 : 0; conFoto(fila(a.equipo_id)); return equipo(a.equipo_id); },
    "archivos/#/borrar": (i) => {
      const a = buscar(S.archivos, i, "Ese archivo no existe.");
      if (a.tipo === "documento" && S.compras.some((c) => c.equipo_id === a.equipo_id && !c.anulada)) falla("Los soportes de una compra no se borran.");
      S.archivos = S.archivos.filter((x) => x !== a); conFoto(fila(a.equipo_id)); return equipo(a.equipo_id);
    },
    compras: (_, d) => comprar(d), ventas: (_, d) => vender(d),
    "compras/#/anular": (i, d) => anular("compras", i, d), "ventas/#/anular": (i, d) => anular("ventas", i, d),
    movimientos: (_, d) => anotarMovimiento(d),
    "movimientos/#/anular": (i, d) => {
      const motivo = txt(d.motivo, "Motivo", 200, true), m = S.movimientos.find((x) => x.id === +i);
      if (!m || m.anulado) falla("Ese movimiento no existe o ya está anulado.");
      if (m.compra_id || m.venta_id) falla("Viene de una compra o una venta: anúlala en Documentos.");
      m.anulado = motivo; anotar(`Anuló un ${m.tipo} de ${R.pesos(m.valor)}: ${motivo}`); return { ok: true };
    },
    negocio: (_, d) => { S.negocio = copia(d); anotar("Cambió los datos del negocio"); return { ok: true }; },
    usuarios: (_, d) => { S.usuarios.push({ id: id("usuario") + 1, nombre: txt(d.nombre, "Nombre", 60, true), telefono: txt(d.telefono, "WhatsApp", 25, true).replace(/\D/g, "") }); anotar(`Autorizó a ${d.nombre}`); return { ok: true }; },
    "usuarios/#/quitar": (i) => { S.usuarios = S.usuarios.filter((u) => u.id !== +i || u.id === 1); anotar("Quitó el acceso a una persona"); return { ok: true }; },
    salir: () => { S.dentro = false; return { ok: true }; },
    reiniciar: async () => { await sembrar(); S.dentro = true; return { ok: true }; },
  };

  async function pedir(ruta, cuerpo) {
    const [camino, consulta] = ruta.split("?"), q = Object.fromEntries(new URLSearchParams(consulta)), p = camino.split("/"), clave = p.map((x) => (/^\d+$/.test(x) ? "#" : x)).join("/"), i = +p[1];
    if (!S) await cargar();
    if (clave === "sesion") return { dentro: S.dentro, nombre: S.usuarios[0].nombre, modo: "demo", nuevo: false };
    if (clave === "codigo") {
      if (cuerpo.telefono.replace(/\D/g, "").length < 7) falla("Escribe un número. Puede ser inventado.");
      codigo = { valor: String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, "0"), intentos: 0, vence: Date.now() + 5 * 60e3 };
      return { modo: "demo", codigo: codigo.valor };
    }
    if (clave === "entrar") {
      const bien = codigo && Date.now() < codigo.vence && codigo.intentos++ < 5 && cuerpo.codigo.replace(/\D/g, "") === codigo.valor;
      if (!bien) falla("El código no coincide o ya venció. Revísalo o pide otro.");
      codigo = null; S.dentro = true; anotar("Entró al panel"); guardar(); return { ok: true };
    }
    if (clave === "equipos/#/archivos") { const r = await subir(i, q, cuerpo); guardar(); return r; }
    const f = (cuerpo ? HACER : LEER)[clave] || falla("No existe.");
    if (!cuerpo) return copia(await f(i, q));
    const antes = copia(S); // todo o nada, como en la base de datos
    try { const r = copia(await f(i, copia(cuerpo))) ; guardar(); return r; }
    catch (e) { S = antes; throw e; }
  }

  async function sembrar() {
    S = vacio();
    try { await DEMO_EJEMPLOS.sembrar({ pedir, reloj: (t) => { reloj = t; }, foto: (i) => S.archivos.push({ id: id("archivo"), equipo_id: i, tipo: "foto", titulo: "Foto de ejemplo", publica: 1, ejemplo: true, datos: DEMO_EJEMPLOS.foto }) }); }
    finally { reloj = null; }
    guardar();
  }
  async function cargar() {
    try { S = JSON.parse(sessionStorage.getItem(CLAVE)); } catch { S = null; }
    if (!S) await sembrar();
  }

  const cinta = '<b>Demostración.</b> Todo es inventado y se borra al cerrar la pestaña. No escribas datos reales.';
  PANEL.pedir = pedir;
  PANEL.enlace = (ruta) => { const [a, q] = ruta.split("?"); return a === "finanzas.csv" ? csv(Object.fromEntries(new URLSearchParams(q))) : S.archivos.find((x) => x.id === +a.split("/")[1])?.datos || ""; };
  PANEL.demo = {
    telefono: "300 000 0000",
    franja: `<p class="p-demo">${cinta}</p>`,
    barra: `<div class="p-demo p-barra"><span>${cinta}</span><span class="flex"><button class="btn sm" data-reiniciar>Reiniciar demo</button><a class="btn sm" href="index.html">Volver a la tienda</a></span></div>`,
    mensaje: (c) => `<span class="p-burbuja"><small>Mensaje de WhatsApp simulado</small>Tu código para entrar al panel es <b>${esc(c.slice(0, 3))} ${esc(c.slice(3))}</b>. Vence en 5 minutos.</span>`,
  };
  // El navegador no abre enlaces data: y, cuando la página se ve dentro de otra, no deja imprimir ni descargar.
  const enMarco = window.top !== window;
  document.addEventListener("click", (e) => {
    const foto = e.target.closest('a[href^="data:image"]'), salida = enMarco && e.target.closest("[data-imp], a[download]");
    if (!foto && !salida) return;
    e.preventDefault(); e.stopPropagation();
    if (foto) PANEL.abrir(`<img src="${foto.href}" alt="Foto del equipo" style="width:100%;border-radius:14px">`);
    else PANEL.aviso("Esta vista de prueba no deja imprimir ni descargar. Funciona abriendo la página en tu computador.");
  }, true);
  // Para pruebas/paridad.js: empezar sin ejemplos y con la sesión abierta
  PANEL.demo.vaciar = () => { S = vacio(); S.dentro = true; };
})();
