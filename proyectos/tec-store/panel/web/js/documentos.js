// Contrato de compra, comprobantes y su impresión
(function () {
  const { $, $$, api, esc, plata, fecha, dia, hacer, aviso, abrir, cerrar, preguntar, campo, datosDe, conPuntos, numero } = PANEL;

  const DOCS = PANEL.opciones.documentos.map((x) => [x, x[0].toUpperCase() + x.slice(1)]);
  const larga = (f) => fecha(f, { day: "numeric", month: "long", year: "numeric" });

  function firma(rol, nombre, doc, huella) {
    return `<div class="firma"><div class="linea${huella ? " corta" : ""}"></div>${huella ? '<div class="huella">Huella</div>' : ""}<b>${esc(rol)}</b><br>${esc(nombre)}<br>${esc(doc)}</div>`;
  }
  function papel(d, anulada) {
    const n = d.negocio, t = d.tercero, sello = anulada ? `<p class="anulado">ANULADO: ${esc(anulada)}</p>` : d.numero === "BORRADOR" ? '<p class="anulado">BORRADOR SIN VALIDEZ</p>' : PANEL.demo ? '<p class="anulado">DOCUMENTO DE DEMOSTRACIÓN, SIN VALIDEZ</p>' : "";
    const cab = `<header><div><h1>${esc(d.titulo)}</h1><p>${esc(n.razon)} · NIT o cédula ${esc(n.nit)}<br>${esc([n.direccion, n.ciudad, n.telefono].filter(Boolean).join(" · "))}</p></div><p><b>N.º ${esc(d.numero)}</b><br>${larga(d.fecha)}</p></header>${sello}`;
    if (d.tipo === "contrato") {
      const rep = n.representante || n.razon, q = d.equipo;
      return `${cab}<p>Entre los suscritos: ${d.partes.map((p) => `<b>${esc(p.rol)}</b>, ${esc(p.texto)}`).join(" ")} Las partes celebran este contrato, que se rige por las siguientes cláusulas:</p>
        ${d.clausulas.map((c, i) => `<p><b>${i + 1}. ${esc(c.titulo)}.</b> ${esc(c.texto)}</p>`).join("")}
        <div class="firmas">${firma("EL VENDEDOR", t.nombre, `${t.tipoDoc} n.º ${t.documento}`, true)}${firma("LA COMPRADORA", rep, n.representante ? n.docRepresentante : `NIT o cédula ${n.nit}`)}</div>
        <h2 class="salto">Anexo. Estado del equipo</h2><p>${esc([q.nombre, q.capacidad, q.color].filter(Boolean).join(", "))} · IMEI ${esc(q.imei)}${q.serie ? ` · Serie ${esc(q.serie)}` : ""}</p>
        <table>${d.anexo.map(([k, x]) => `<tr><th>${esc(k)}</th><td>${esc(x)}</td></tr>`).join("")}</table>
        <div class="firmas">${firma("EL VENDEDOR", t.nombre, `${t.tipoDoc} n.º ${t.documento}`)}${firma("LA COMPRADORA", rep, "")}</div>
        <section class="salto"><header><div><h1>Comprobante de compra</h1><p>${esc(n.razon)} · NIT o cédula ${esc(n.nit)}</p></div><p><b>N.º ${esc(d.numero)}</b><br>${larga(d.fecha)}</p></header>${sello}
          <table><tr><th>Pagado a</th><td>${esc(t.nombre)}, ${esc(t.tipoDoc)} n.º ${esc(t.documento)}</td></tr><tr><th>Dirección y teléfono</th><td>${esc([t.direccion, t.ciudad, t.telefono].join(", "))}</td></tr>
          <tr><th>Concepto</th><td>Compra de ${esc([q.nombre, q.capacidad, q.color].filter(Boolean).join(", "))} usado. IMEI ${esc([q.imei, q.imei2].filter(Boolean).join(" y "))}${q.serie ? `. Serie ${esc(q.serie)}` : ""}</td></tr><tr><th>Valor</th><td><b>${plata(d.valor)}</b> (${esc(d.letras)})</td></tr><tr><th>Medio de pago</th><td>${esc(d.medio)}</td></tr></table>
          <p class="legal">Soporte interno de la compra. No reemplaza el documento soporte electrónico de la DIAN cuando el comprador está obligado a generarlo.</p>
          <div class="firmas">${firma("RECIBÍ EL DINERO", t.nombre, `${t.tipoDoc} n.º ${t.documento}`, true)}${firma("ENTREGÓ EL DINERO", rep, "")}</div></section>`;
    }
    return `${cab}<table><tr><th>Cliente</th><td>${esc(t.nombre)}, ${esc(t.tipoDoc)} n.º ${esc(t.documento)}</td></tr>${[t.direccion, t.ciudad, t.telefono, t.correo].some(Boolean) ? `<tr><th>Contacto</th><td>${esc([t.direccion, t.ciudad, t.telefono, t.correo].filter(Boolean).join(", "))}</td></tr>` : ""}</table>
      <table class="items"><tr><th>Producto</th><th>Cant.</th><th>Valor</th><th>Total</th></tr>${d.items.map((x) => `<tr><td><b>${esc(x.descripcion)}</b>${x.detalle ? `<br>${esc(x.detalle)}` : ""}${x.informado ? `<br><i>Informado al cliente: ${esc(x.informado)}</i>` : ""}</td><td>${x.cantidad}</td><td>${plata(x.valor)}</td><td>${plata(x.valor * x.cantidad)}</td></tr>`).join("")}<tr class="tot"><td colspan="3">Total</td><td>${plata(d.valor)}</td></tr></table>
      <p>Son: ${esc(d.letras)}. Medio de pago: ${esc(d.medio)}.</p>${d.notas ? `<p>${esc(d.notas)}</p>` : ""}
      <p><b>Garantía.</b> ${d.garantia ? `${d.garantia} ${d.garantia === 1 ? "mes" : "meses"} desde la entrega sobre el funcionamiento. No cubre golpes, líquidos, intervención de terceros ni los detalles informados arriba. Presenta este comprobante para hacerla efectiva.` : "Producto usado vendido sin garantía. El cliente fue informado y lo acepta por escrito con su firma."}</p>
      <p class="legal">Este comprobante no es una factura electrónica de venta. Si el negocio está obligado a facturar, debe expedirla por un medio autorizado por la DIAN.</p>
      <div class="firmas">${firma("CLIENTE", t.nombre, `${t.tipoDoc} n.º ${t.documento}`)}${firma("VENDEDOR", n.representante || n.razon, "")}</div>`;
  }

  function imprimir(html) {
    $("#papel").innerHTML = html;
    document.body.classList.add("imprimiendo");
    addEventListener("afterprint", () => { document.body.classList.remove("imprimiendo"); $("#papel").innerHTML = ""; }, { once: true });
    print();
  }

  // Muestra un documento guardado (ruta) o un HTML ya armado
  async function verDocumento(ruta, listo, alAnular) {
    const r = ruta && await api(ruta), html = listo || papel(r.documento, r.anulada);
    const v = abrir(`<div class="papel">${html}</div><div class="flex fin"><button class="btn primary" data-imp>Imprimir o guardar PDF</button>${ruta && !r.anulada ? '<button class="btn" data-anular>Anular</button>' : ""}</div>`, { ancho: 900 });
    $("[data-imp]", v).onclick = () => imprimir(html);
    const a = $("[data-anular]", v);
    if (a) a.onclick = () => hacer(null, async () => {
      const motivo = await preguntar({ titulo: `¿Anular ${r.documento.numero}?`, texto: "No se borra: queda marcado como anulado y su movimiento sale de las finanzas.", campo: "Motivo", boton: "Anular" });
      if (!motivo) return;
      await api(ruta + "/anular", { motivo }); aviso("Documento anulado");
      alAnular ? alAnular() : dispatchEvent(new Event("hashchange"));
    });
  }

  // ---------- compra ----------
  function revisarYGuardar(ruta, cuerpo, volver, fin) {
    return async () => {
      const { documento } = await api(ruta, { ...cuerpo, previa: true });
      const v = abrir(`<h2 class="title-md">Revisa antes de guardar</h2><div class="papel">${papel(documento)}</div><div class="flex fin"><button class="btn primary">Guardar y numerar</button><button class="btn" data-volver>Corregir</button></div>`, { ancho: 900 });
      $("[data-volver]", v).onclick = volver;
      $(".primary", v).onclick = (e) => hacer(e.target, async () => { const r = await api(ruta, cuerpo); fin(); await verDocumento(`${ruta}/${r.id}`); aviso(`Guardado ${r.numero}. Imprímelo para firmarlo.`); });
    };
  }

  function formCompra(e, fin, previo = {}) {
    const p = previo.vendedor || {};
    const v = abrir(`<h2 class="title-md">Comprar ${esc(e.nombre)}</h2><p>Con estos datos se hace el contrato. Pide el documento original y compara la foto.</p>
      <form><h3>Quien vende</h3><div class="campos">${campo("nombre", "Nombre completo", { obligatorio: true, max: 100, valor: p.nombre })}${campo("tipoDoc", "Documento", { opciones: DOCS.slice(0, 4), valor: p.tipoDoc })}
        ${campo("documento", "Número", { obligatorio: true, max: 25, valor: p.documento })}${campo("expedida", "Expedida en", { max: 60, valor: p.expedida })}${campo("telefono", "Teléfono", { obligatorio: true, tipo: "tel", max: 25, valor: p.telefono })}${campo("correo", "Correo", { tipo: "email", max: 100, valor: p.correo })}
        ${campo("direccion", "Dirección", { obligatorio: true, max: 120, valor: p.direccion })}${campo("ciudad", "Ciudad", { obligatorio: true, max: 60, valor: p.ciudad })}</div>
      <h3>Pago</h3><div class="campos">${campo("valor", "Valor que pagas", { obligatorio: true, plata: true, max: 15, valor: conPuntos(previo.valor) })}${campo("medio", "Medio de pago", { opciones: PANEL.opciones.medios, valor: previo.medio })}${campo("fecha", "Fecha", { tipo: "date", obligatorio: true, valor: previo.fecha || dia() })}</div>
      <div class="flex fin"><button class="btn primary">Ver contrato</button></div></form>`, { ancho: 820 });
    $("form", v).onsubmit = (ev) => {
      ev.preventDefault();
      const { valor, medio, fecha: f, ...vendedor } = datosDe(ev.target), c = { equipo_id: e.id, vendedor, valor, medio, fecha: f };
      hacer($(".primary", v), revisarYGuardar("compras", c, () => formCompra(e, fin, c), fin));
    };
  }

  // ---------- venta ----------
  async function formVenta(e, fin, previo) {
    const libres = (await api("equipos")).equipos.filter((x) => ["comprado", "publicado"].includes(x.estado));
    const items = previo?.items || (e ? [{ equipo_id: e.id, valor: e.precio }] : [{ descripcion: "", cantidad: 1, valor: null }]), p = previo?.cliente || {};
    const v = abrir(`<h2 class="title-md">Nueva venta</h2><form><h3>Productos</h3><div id="items"></div><div class="flex"><button type="button" class="btn sm" data-mas="equipo" ${libres.length ? "" : "disabled"}>Agregar equipo</button><button type="button" class="btn sm" data-mas="otro">Agregar accesorio o servicio</button><b class="p-total" id="total"></b></div>
      <h3>Cliente</h3><div class="campos">${campo("nombre", "Nombre completo", { obligatorio: true, max: 100, valor: p.nombre })}${campo("tipoDoc", "Documento", { opciones: DOCS, valor: p.tipoDoc })}${campo("documento", "Número", { obligatorio: true, max: 25, valor: p.documento })}${campo("telefono", "Teléfono", { tipo: "tel", max: 25, valor: p.telefono })}${campo("correo", "Correo", { tipo: "email", max: 100, valor: p.correo })}${campo("direccion", "Dirección", { max: 120, valor: p.direccion })}${campo("ciudad", "Ciudad", { max: 60, valor: p.ciudad })}</div>
      <h3>Pago</h3><div class="campos">${campo("medio", "Medio de pago", { opciones: PANEL.opciones.medios, valor: previo?.medio })}${campo("fecha", "Fecha", { tipo: "date", obligatorio: true, valor: previo?.fecha || dia() })}${campo("garantia", "Garantía (meses)", { tipo: "number", obligatorio: true, valor: previo?.garantia ?? STORE.warrantyUsedMonths })}</div>${campo("notas", "Notas", { max: 300, valor: previo?.notas })}
      <div class="flex fin"><button class="btn primary">Ver comprobante</button></div></form>`, { ancho: 820 });
    const caja = $("#items", v);
    const total = () => { $("#total", v).textContent = "Total " + plata(items.reduce((s, x) => s + (x.valor || 0) * (x.cantidad || 1), 0)); };
    const pintar = () => {
      caja.innerHTML = items.map((x, i) => `<div class="p-item" data-i="${i}">${"equipo_id" in x ? `<select class="input" data-c="equipo_id" aria-label="Equipo">${libres.map((q) => `<option value="${q.id}" ${q.id === x.equipo_id ? "selected" : ""}>${esc(`${q.sku} · ${q.nombre} ${q.capacidad || ""}`)}</option>`).join("")}</select>`
        : `<input class="input" data-c="descripcion" placeholder="Vidrio templado" aria-label="Descripción" maxlength="120" required value="${esc(x.descripcion)}"><input class="input cant" type="number" min="1" max="999" data-c="cantidad" aria-label="Cantidad" value="${x.cantidad}">`}
        <input class="input" data-c="valor" data-plata inputmode="numeric" placeholder="Valor" aria-label="Valor" required value="${conPuntos(x.valor)}"><button type="button" class="enlace" data-menos="${i}">Quitar</button></div>`).join("");
      total();
    };
    const leer = (ev) => {
      const c = ev.target.dataset.c; if (!c) return;
      const x = items[ev.target.closest("[data-i]").dataset.i];
      x[c] = c === "descripcion" ? ev.target.value : c === "valor" ? numero(ev.target.value) : +ev.target.value;
      if (c === "equipo_id" && ev.type === "change") { x.valor = libres.find((q) => q.id === x.equipo_id)?.precio || null; pintar(); } else total();
    };
    caja.addEventListener("input", leer); caja.addEventListener("change", leer);
    v.addEventListener("click", (ev) => {
      const m = ev.target.closest("[data-mas]"), q = ev.target.closest("[data-menos]");
      if (m) { const l = libres.find((x) => !items.some((y) => y.equipo_id === x.id)); if (m.dataset.mas === "equipo") { if (!l) return aviso("No hay más equipos disponibles."); items.push({ equipo_id: l.id, valor: l.precio }); } else items.push({ descripcion: "", cantidad: 1, valor: null }); pintar(); }
      if (q) { items.splice(+q.dataset.menos, 1); pintar(); }
    });
    pintar();
    $("form", v).onsubmit = (ev) => {
      ev.preventDefault();
      const { medio, fecha: f, garantia, notas, ...cliente } = datosDe(ev.target), c = { items, cliente, medio, fecha: f, garantia: +garantia, notas };
      hacer($(".primary", v), revisarYGuardar("ventas", c, () => formVenta(e, fin, c), fin));
    };
  }

  // ---------- lista ----------
  async function lista(v) {
    const { documentos } = await api("documentos"), otra = () => dispatchEvent(new Event("hashchange"));
    v.innerHTML = `<div class="p-cab"><div><h1 class="title-lg">Documentos</h1><p>Contratos de compra y comprobantes de venta.</p></div><button class="btn primary" id="vender">Nueva venta</button></div>
      <div class="glass p-hoja">${documentos.length ? `<table class="p-datos"><thead><tr><th>Número</th><th>Fecha</th><th>Persona</th><th>Detalle</th><th class="n">Valor</th><th></th></tr></thead><tbody>${documentos.map((d) => `<tr class="${d.anulada ? "nulo" : ""}"><td><b>${esc(d.numero)}</b><br><small>${d.tipo === "compra" ? "Compra" : "Venta"}${d.anulada ? " anulada" : ""}</small></td><td>${fecha(d.fecha)}</td><td>${esc(d.tercero)}</td><td>${esc(d.detalle)}</td><td class="n">${plata(d.valor)}</td><td><button class="btn sm" data-ver="${d.tipo}s/${d.id}">Ver</button></td></tr>`).join("")}</tbody></table>` : '<p class="empty">Aún no hay documentos. El contrato se hace desde cada equipo.</p>'}</div>`;
    $("#vender", v).onclick = (e) => hacer(e.target, () => formVenta(null, otra));
    v.addEventListener("click", (e) => { const b = e.target.closest("[data-ver]"); if (b) hacer(b, () => verDocumento(b.dataset.ver)); });
  }

  PANEL.documentos = { verDocumento, formCompra, formVenta, lista };
})();
