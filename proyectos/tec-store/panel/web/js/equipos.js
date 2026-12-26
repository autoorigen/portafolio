// Lista de equipos, revisión y ficha técnica
(function () {
  const { $, $$, api, esc, plata, fecha, hacer, aviso, abrir, cerrar, preguntar, campo, datosDe, numero, conPuntos, estado, SIGNO } = PANEL;
  const { formCompra, formVenta, verDocumento } = PANEL.documentos;

  const GB = ["64 GB", "128 GB", "256 GB", "512 GB", "1 TB", "2 TB"];
  const TIPO = { scratch: "Rayón", dent: "Golpe", crack: "Fisura", chip: "Desportillado", scuff: "Desgaste" };
  const COMO = {
    faceid: "Bloquea y desbloquea con el rostro.", screen: "Arrastra un ícono por toda la pantalla y busca manchas o líneas.", truetone: "Actívalo en el Centro de control: el tono debe cambiar.",
    camRear: "Foto y video con cada lente y con flash.", camFront: "Foto y video. Busca manchas.", mic: "Graba una nota de voz y un video.", speaker: "Reproduce música al máximo volumen.",
    earpiece: "Haz una llamada sin altavoz.", wifi: "Conéctalo a una red y a unos audífonos.", signal: "Pon una SIM, llama y usa datos.", charge: "Carga por cable y sin cable.", buttons: "Volumen, encendido, silencio y vibración.",
  };
  const HISTORIAL = [["", "Sin revisar"], ["nada", "No aparece en la lista"], ["genuina", "Pieza genuina de Apple"], ["usada", "Usada"], ["desconocida", "Desconocida"], ["pendiente", "Terminar reparación / no verificada"]];

  let abierto = null; // detalle en pantalla: { soltar }
  const soltar = async () => { const a = abierto; abierto = null; if (a) await a.soltar(); };

  // ---------------------------------------------------------------- lista
  async function lista(v) {
    let equipos = (await api("equipos")).equipos, filtro = "activos", busca = "", udid = null, ocupado = false, error = "", listo = false, ultimo = "";
    const FILTROS = { activos: ["Activos", (e) => !["vendido", "descartado"].includes(e.estado)], vendido: ["Vendidos", (e) => e.estado === "vendido"], descartado: ["No comprados", (e) => e.estado === "descartado"] };
    v.innerHTML = `<div class="p-cab"><div><h1 class="title-lg">Equipos</h1><p>Revisa el iPhone, cómpralo con contrato y publícalo en la tienda.</p></div></div>
      <section class="glass card p-cable" id="cable" aria-live="polite"></section>
      <div class="flex p-filtros"><div class="chips">${Object.entries(FILTROS).map(([k, [t]]) => `<button class="chip ${k === filtro ? "active" : ""}" data-f="${k}" aria-pressed="${k === filtro}">${t}</button>`).join("")}</div>
        <input class="input" id="busca" type="search" placeholder="Buscar modelo, código o IMEI" aria-label="Buscar equipos"></div>
      <div class="p-lista" id="lista"></div>`;

    const pintar = () => {
      const l = equipos.filter(FILTROS[filtro][1]).filter((e) => [e.nombre, e.sku, e.imei, e.serie].join(" ").toLowerCase().includes(busca));
      $("#lista", v).innerHTML = l.length ? l.map((e) => `<a class="glass p-equipo" href="#/equipos/${e.id}">
          <span class="p-mini">${e.foto ? `<img src="${PANEL.enlace("archivos/" + e.foto)}" alt="" loading="lazy">` : dibujo(e, "back")}</span>
          <span class="p-que"><b>${esc(e.nombre)}</b><small>${esc([e.sku, e.capacidad, e.color_nombre].filter(Boolean).join(" · "))}</small></span>
          <span class="p-dato">${estado(e.estado)}</span>
          <span class="p-dato"><small>Pantalla</small><span class="p-pt ${e.pantalla.nivel}">${esc(e.pantalla.estado)}</span></span>
          <span class="p-dato p-num"><small>Batería</small>${e.salud ? e.salud + " %" : "–"}</span>
          <span class="p-dato p-num"><small>${e.precio ? "Precio" : "Costo"}</small>${e.precio || e.costo ? plata(e.precio || e.costo) : "–"}</span></a>`).join("")
        : `<div class="glass empty">${equipos.length ? "No hay equipos con ese filtro." : "Aún no hay equipos. Conecta un iPhone o agrégalo a mano."}</div>`;
    };
    v.addEventListener("click", (e) => {
      const f = e.target.closest("[data-f]");
      if (f) { filtro = f.dataset.f; $$("[data-f]", v).forEach((b) => { b.classList.toggle("active", b === f); b.setAttribute("aria-pressed", b === f); }); pintar(); }
      if (e.target.closest("[data-manual]")) manual();
      if (e.target.closest("[data-leer]")) leer();
    });
    $("#busca", v).oninput = (e) => { busca = e.target.value.trim().toLowerCase(); pintar(); };
    pintar();

    const cable = (html) => { if (html !== ultimo) { ultimo = html; $("#cable", v).innerHTML = html; } }; // sin redibujar bajo el cursor
    function pintarCable(s) {
      const boton = `<button class="btn" data-manual>Agregar a mano</button>`, falla = error ? `<p class="es-error" role="alert">${esc(error)}</p>` : "";
      if (ocupado) return cable(`<div><h2 class="title-md">Leyendo el iPhone…</h2><p>Si aparece un aviso en su pantalla, toca «Confiar» y escribe el código. Tienes un minuto.</p></div><span class="p-gira" aria-hidden="true"></span>`);
      if (s && !s.usbmuxd && !udid) return cable(`<div><h2 class="title-md">Falta un componente para leer por cable</h2><p>Instálalo una vez en la terminal: <code>sudo apt install usbmuxd</code></p></div><div class="flex">${boton}</div>`);
      const varios = s && s.equipos.length > 1;
      cable(`<div><h2 class="title-md">${udid ? "iPhone conectado" : "Conecta un iPhone por cable"}</h2><p>${varios ? "Hay varios equipos conectados. Deja solo el que vas a revisar." : udid ? "Desbloquéalo y pulsa Leer equipo." : "Desbloquéalo y el panel lo detecta solo."}</p>${falla}</div>
        <div class="flex"><button class="btn primary" data-leer ${udid && !varios ? "" : "disabled"}>Leer equipo</button>${boton}</div>`);
    }
    async function vigilar() {
      if (listo) return;
      if (!ocupado && !document.hidden) {
        try { const s = await api("escaner"), antes = udid; udid = s.equipos[0] || null; if (udid !== antes) error = ""; if (!ocupado) pintarCable(s); }
        catch (e) { udid = null; error = e.message; pintarCable(null); }
      }
      if (!listo) setTimeout(vigilar, 2000);
    }
    async function leer() {
      ocupado = true; error = ""; pintarCable();
      try { const e = await api("escaner", { udid }); if (!listo) location.hash = `#/equipos/${e.id}`; }
      catch (e) { error = e.message; }
      ocupado = false; if (!listo) pintarCable({ usbmuxd: true, equipos: udid ? [udid] : [] });
    }
    abierto = { soltar: () => { listo = true; } };
    pintarCable(null); vigilar();
  }

  function manual() {
    const v = abrir(`<h2 class="title-md">Agregar un equipo a mano</h2><p>Para equipos que no encienden, que no son iPhone o que no quieres conectar.</p>
      <form><div class="campos">${campo("nombre", "Modelo", { obligatorio: true, max: 60, ayuda: "iPhone 13 Pro" })}${campo("imei", "IMEI (marca *#06#)", { modo: "numeric", max: 20, ayuda: "15 dígitos" })}</div>
      <div class="flex fin"><button class="btn primary">Empezar revisión</button></div></form>`, { ancho: 620 });
    $("form", v).onsubmit = (e) => { e.preventDefault(); hacer($("button", e.target), async () => { const r = await api("equipos", datosDe(e.target)); cerrar(); location.hash = `#/equipos/${r.id}`; }); };
  }

  const modeloDe = (e) => modelById(e.modelo) || MODELS.find((m) => m.name === e.nombre);
  // El panel no permite código dentro del HTML, así que la imagen que falte se dibuja desde aquí.
  document.addEventListener("error", (x) => x.target.matches?.("image[data-m]") && phoneImgFallback(x.target), true);
  const dibujo = (e, view, defects) => phoneSVG(modeloDe(e) || modelById("15"), { color: e.color ?? 0, view, defects }).replace(/ onerror="[^"]*"/g, "");

  // ---------------------------------------------------------------- detalle
  async function detalle(v, id) {
    let e = await api("equipos/" + id), lado = "back", cola = Promise.resolve(), reloj = null, pendiente = false;
    if (!e.modelo && modeloDe(e)) e.modelo = modeloDe(e).id;
    const rev = Object.assign({ piezas: {}, pruebas: {}, defectos: [], capacidadMaxima: null, buscarApagado: false, imeiLimpio: false, accesorios: "" }, e.revision);
    const cerrado = ["vendido", "descartado"].includes(e.estado), inf = e.informe;

    // ---------- guardado automático ----------
    const marca = (t, mal) => { const g = $("#guardado", v); if (g) { g.textContent = t; g.classList.toggle("mal", !!mal); } };
    function guardar() {
      clearTimeout(reloj); reloj = null;
      if (!pendiente) return cola;
      pendiente = false;
      cola = cola.catch(() => {}).then(async () => {
        marca("Guardando…");
        try {
          const r = await api("equipos/" + id, { modelo: e.modelo, color: e.color, color_nombre: e.color_nombre, capacidad: e.capacidad, notas: e.notas, calidad: e.calidad, precio: e.precio, imei: e.imei, serie: e.serie, revision: rev });
          e.analisis = r.analisis; e.costo = r.costo; marca("Guardado"); lateral();
        } catch (x) { marca("Sin guardar: " + x.message, true); throw x; }
      });
      cola.catch(() => {});
      return cola;
    }
    const cambio = () => { pendiente = true; marca("Guardando…"); clearTimeout(reloj); reloj = setTimeout(guardar, 500); };
    // Solo lo que decide el servidor: los campos pueden tener cambios que aún no se guardan.
    const recargar = (r) => { for (const k of ["estado", "archivos", "analisis", "costo", "compras", "ventas"]) e[k] = r[k]; fotos(); lateral(); };
    const accion = (b, f) => hacer(b, async () => { await guardar(); await f(); });
    const otraVez = () => dispatchEvent(new Event("hashchange"));

    const dl = (f) => `<dl class="es-datos">${f.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${x ? esc(x) : '<span class="muted">No disponible</span>'}</dd></div>`).join("")}</dl>`;
    const dato = (l) => inf?.identificadores.find((i) => i.label === l)?.valor;

    v.innerHTML = `<div class="p-cab"><div><a class="enlace" href="#/equipos">← Equipos</a><h1 class="title-lg">${esc(e.nombre)}</h1>
        <p>${esc([e.sku, e.capacidad].filter(Boolean).join(" · "))} · Creado el ${fecha(e.creado)} <span id="guardado" class="small muted" role="status"></span></p></div></div>
      <div class="p-dos"><fieldset class="p-pasos" ${cerrado ? "disabled" : ""}>
        <section class="glass card"><h2>1. Datos del equipo</h2>
          ${inf ? `${dl([["IMEI", e.imei], ["IMEI 2", e.imei2], ["Número de serie", e.serie], ["iOS", inf.equipo.ios], ["Origen", inf.equipo.origen], ["Activación", inf.estado.activacion === "Activated" ? "Activado" : inf.estado.activacion], ["Ciclos de batería", inf.bateria.ciclos != null && String(inf.bateria.ciclos)], ["Capacidad medida", inf.bateria.actualMah && `${inf.bateria.actualMah} de ${inf.bateria.disenoMah || "?"} mAh`], ["Leído por cable", fecha(inf.fecha, { dateStyle: "medium", timeStyle: "short" })]])}
              ${inf.avisos.length ? `<p class="small muted">El iPhone no entregó: ${esc(inf.avisos.join(", "))}.</p>` : ""}`
        : `<div class="campos">${campo("imei", "IMEI (marca *#06#)", { valor: e.imei, modo: "numeric", max: 20 })}${campo("serie", "Número de serie", { valor: e.serie, max: 20 })}</div>`}
          <div class="p-checks">
            <label><input type="checkbox" data-rev="imeiLimpio" ${rev.imeiLimpio ? "checked" : ""}><span>Consulté el IMEI en <a href="https://www.imeicolombia.com.co" target="_blank" rel="noopener noreferrer">imeicolombia.com.co</a> y no tiene reporte</span></label>
            <label><input type="checkbox" data-rev="buscarApagado" ${rev.buscarApagado ? "checked" : ""}><span>El dueño cerró sesión en iCloud y Buscar mi iPhone está desactivado</span></label></div></section>

        <section class="glass card"><h2>2. Piezas y pantalla</h2>
          <p>En el iPhone abre Ajustes › General › Información y busca «Piezas e historial de servicio». Anota lo que dice de cada pieza.</p>
          <div class="p-tabla">${piezas()}</div>
          <p class="nota">Apple no publica con qué número de pieza salió cada iPhone de fábrica, así que ningún programa puede compararlos con el original por cable. El panel guarda los números que entrega el equipo y avisa si cambian cuando lo vuelves a leer.</p>
          <label class="campo corto"><span>Capacidad máxima según Ajustes › Batería (%)</span><input class="input" type="number" min="1" max="100" name="capacidadMaxima" value="${rev.capacidadMaxima ?? ""}" placeholder="${inf?.bateria.saludEstimada ? "Estimada: " + inf.bateria.saludEstimada : ""}"></label></section>

        <section class="glass card"><h2>3. Pruebas de funcionamiento</h2><p>El cable no prueba estos componentes. Hazlas en el equipo y marca el resultado.</p>
          <div class="p-pruebas">${Object.entries(PANEL.opciones.pruebas).map(([k, n]) => { const r = rev.pruebas[k] || {}; return `<div class="p-prueba" data-prueba="${k}"><div><b>${esc(n)}</b><small>${esc(COMO[k])}</small></div>
            <div class="p-tres" role="group" aria-label="${esc(n)}">${[["ok", "Bien"], ["warn", "Detalle"], ["bad", "Falla"]].map(([s, t]) => `<button type="button" class="${s}" data-s="${s}" aria-pressed="${r.s === s}">${t}</button>`).join("")}</div>
            <input class="input" maxlength="200" placeholder="¿Qué le pasa?" aria-label="Nota de ${esc(n)}" value="${esc(r.nota)}" ${r.s && r.s !== "ok" ? "" : "hidden"}></div>`; }).join("")}</div>
          <button type="button" class="btn sm" id="todas">Marcar como bien las que faltan</button></section>

        <section class="glass card"><h2>4. Detalles físicos</h2><p>Toca el dibujo donde está el golpe, rayón o fisura.</p>
          <div class="p-fisico"><div><div class="p-tres lado" role="group" aria-label="Lado del equipo"><button type="button" data-lado="back" aria-pressed="true">Atrás</button><button type="button" data-lado="front" aria-pressed="false">Frente</button></div>
            <div class="p-telefono" id="telefono"></div></div><div id="detalles"></div></div></section>

        <section class="glass card"><h2>5. Fotos</h2><p>Se guardan en la carpeta del equipo, sin la ubicación GPS. Las marcadas con el ojo se verán en la página.</p>
          <div class="flex"><label class="btn primary">Subir fotos<input type="file" id="subir" accept="image/*,.heic,.heif" multiple class="oculto"></label><button type="button" class="btn" id="camara">Tomar con la cámara</button><button type="button" class="btn" id="carpeta">Abrir carpeta</button></div>
          <div class="p-fotos" id="fotos"></div></section>

        <section class="glass card"><h2>6. Ficha para la página</h2>
          <div class="campos">${campo("modelo", "Modelo del catálogo", { valor: e.modelo, opciones: [["", "Elegir"], ...MODELS.map((m) => [m.id, m.name])] })}<span id="colorBox"></span>
            ${campo("capacidad", "Capacidad", { valor: e.capacidad, opciones: [["", "Elegir"], ...GB] })}${campo("calidad", "Calificación", { valor: e.calidad, opciones: [["", "Elegir"], ["A", "A · Excelente"], ["B", "B · Muy bueno"], ["C", "C · Con detalles"]] })}
            ${campo("precio", "Precio de venta", { valor: conPuntos(e.precio), plata: true, max: 15 })}${campo("accesorios", "Accesorios que trae", { valor: rev.accesorios, max: 200, ayuda: "Caja, cable…" })}</div>
          ${campo("notas", "Descripción para el cliente", { valor: e.notas, largo: true, ayuda: "Equipo muy bien cuidado…" })}</section>
      </fieldset><aside class="p-lado" id="lateral" aria-live="polite"></aside></div>`;

    function piezas() {
      const seriales = Object.fromEntries((inf?.piezas || []).map((p) => [p.k, p]));
      const apple = inf ? inf.historialApple : Object.keys(PANEL.opciones.piezas);
      const filas = [...new Set([...Object.keys(PANEL.opciones.piezas), ...Object.keys(seriales)])];
      return filas.map((k) => `<div class="es-pieza"><b>${esc(seriales[k]?.label || PANEL.opciones.piezas[k])}</b><span class="serial">${seriales[k]?.serial ? esc(seriales[k].serial) : `<span class="muted">${inf ? "El iPhone no entrega el número" : "Sin leer por cable"}</span>`}</span>${
        apple.includes(k) && PANEL.opciones.piezas[k] ? `<select class="input" data-pieza="${k}" aria-label="Historial de Apple: ${esc(PANEL.opciones.piezas[k])}">${HISTORIAL.map(([x, t]) => `<option value="${x}" ${(rev.piezas[k] || "") === x ? "selected" : ""}>${t}</option>`).join("")}</select>` : `<span class="small muted">${["camUltra", "camTele"].includes(k) ? "Se anota en la cámara trasera" : "Apple no muestra su historial en este equipo"}</span>`}</div>`).join("");
    }

    // ---------- resultado y acciones ----------
    function lateral() {
      const a = e.analisis, compra = e.compras.find((c) => !c.anulada), venta = e.ventas.find((c) => !c.anulada);
      const falta = e.estado === "revision" ? ["Para comprarlo falta", a.faltaCompra] : e.estado === "comprado" ? ["Para publicarlo falta", a.faltaPublicar] : ["", []];
      $("#lateral", v).innerHTML = `<div class="glass card"><div class="flex entre">${estado(e.estado)}${e.costo ? `<span class="small muted">Costo ${plata(e.costo)}</span>` : ""}</div>
          <div class="p-veredicto ${a.pantalla.nivel}"><small>Pantalla</small><b>${esc(a.pantalla.estado)}</b><span>${esc(a.pantalla.detalle)}</span></div>
          <div class="p-hall">${a.hallazgos.filter((h) => !h.titulo.startsWith("Pantalla: ")).map((h) => `<div class="check-item ${h.nivel}"><span class="st ${h.nivel}">${SIGNO[h.nivel]}</span><div>${esc(h.titulo)}${h.detalle ? `<small>${esc(h.detalle)}</small>` : ""}</div></div>`).join("")}</div>
          ${falta[1].length ? `<div class="p-falta"><b>${falta[0]}</b><ul>${falta[1].map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
          <div class="p-acciones">${{
            revision: `<button class="btn primary" data-a="comprar" ${a.faltaCompra.length ? "disabled" : ""}>Comprar y hacer contrato</button><button class="btn" data-a="descartar">No se compró</button>`,
            comprado: `<button class="btn primary" data-a="publicar" ${a.faltaPublicar.length ? "disabled" : ""}>Publicar en la página</button><button class="btn" data-a="vender">Vender</button>`,
            publicado: `<button class="btn primary" data-a="vender">Vender</button><button class="btn" data-a="retirar">Retirar de la página</button>`, vendido: "", descartado: "",
          }[e.estado]}
            ${compra ? `<button class="btn" data-doc="compras/${compra.id}">Contrato ${compra.numero}</button>` : ""}${venta ? `<button class="btn" data-doc="ventas/${venta.id}">Comprobante ${venta.numero}</button>` : ""}
            <button class="btn" data-a="ficha">Ficha técnica</button></div></div>
        <div class="glass card"><h3>Documentos privados</h3><p class="small">Contrato firmado, copia de la cédula o factura. Nunca van a la página.</p>
          ${e.archivos.filter((x) => x.tipo === "documento").map((x) => `<div class="p-doc"><a href="${PANEL.enlace("archivos/" + x.id)}" target="_blank" rel="noopener">${esc(x.titulo)}</a><button class="enlace" data-borrar="${x.id}" aria-label="Borrar ${esc(x.titulo)}">Borrar</button></div>`).join("")}
          <label class="btn sm">Adjuntar<input type="file" id="adjuntar" accept="image/*,.pdf,.heic" multiple class="oculto"></label></div>`;
    }
    $("#lateral", v).addEventListener("click", (ev) => {
      const b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.doc) return hacer(b, () => verDocumento(b.dataset.doc));
      if (b.dataset.borrar) return borrar(b, b.dataset.borrar);
      const f = {
        comprar: () => formCompra(e, otraVez), vender: () => formVenta(e, otraVez), ficha: () => verFicha({ ...e, revision: rev }),
        publicar: async () => { if (await preguntar({ titulo: "¿Publicar en la página?", texto: PANEL.demo ? "Es una demostración: la página no cambia." : "Aparecerá en iPhone › Usados de la copia de la tienda en este computador. Al publicar el primero desaparecen los usados de ejemplo.", boton: "Publicar" })) { recargar(await api(`equipos/${id}/publicar`, {})); aviso(PANEL.demo ? "En la demo no cambia la página. En el panel real aparece en iPhone › Usados." : "Publicado en la tienda de este computador"); } },
        retirar: async () => recargar(await api(`equipos/${id}/retirar`, {})),
        descartar: async () => { if (await preguntar({ titulo: "¿Cerrar sin comprar?", texto: "La revisión queda guardada en No comprados y ya no se podrá editar.", boton: "Cerrar revisión" })) { await api(`equipos/${id}/descartar`, {}); location.hash = "#/equipos"; } },
      }[b.dataset.a];
      if (f) accion(b, f);
    });
    $("#lateral", v).addEventListener("change", (ev) => { if (ev.target.id === "adjuntar") subir(ev.target, "documento"); });

    // ---------- campos ----------
    function colores() {
      const m = modelById(e.modelo);
      $("#colorBox", v).innerHTML = m ? campo("color", "Color", { valor: e.color, opciones: [["", "Elegir"], ...m.colors.map((c, i) => [i, c.name])] }) : campo("color_nombre", "Color", { valor: e.color_nombre, max: 40 });
    }
    $(".p-pasos", v).addEventListener("input", (ev) => {
      const t = ev.target;
      if (t.tagName === "SELECT") return;
      if (t.dataset.rev) rev[t.dataset.rev] = t.checked;
      else if (t.name === "capacidadMaxima") { if (t.value && !t.validity.valid) return; rev.capacidadMaxima = t.value ? +t.value : null; }
      else if (t.name === "accesorios") rev.accesorios = t.value;
      else if (t.name === "precio") e.precio = numero(t.value) || null;
      else if (["notas", "imei", "serie", "color_nombre"].includes(t.name)) e[t.name] = t.value;
      else if (t.closest("[data-prueba]")) rev.pruebas[t.closest("[data-prueba]").dataset.prueba].nota = t.value;
      else return;
      cambio();
    });
    $(".p-pasos", v).addEventListener("change", (ev) => {
      const t = ev.target;
      if (t.tagName !== "SELECT") return;
      if (t.dataset.pieza) rev.piezas[t.dataset.pieza] = t.value;
      else if (t.name === "modelo") { e.modelo = t.value || null; e.color = null; e.color_nombre = null; colores(); fisico(); }
      else if (t.name === "color") { e.color = t.value === "" ? null : +t.value; e.color_nombre = e.color == null ? null : modelById(e.modelo).colors[e.color].name; fisico(); }
      else if (t.name) e[t.name] = t.value || null;
      cambio();
    });
    const marcar = (fila, s) => {
      const k = fila.dataset.prueba, nota = $("input", fila);
      rev.pruebas[k] = { s, nota: s === "ok" ? "" : nota.value };
      $$("[data-s]", fila).forEach((b) => b.setAttribute("aria-pressed", b.dataset.s === s));
      nota.hidden = s === "ok";
    };
    v.addEventListener("click", (ev) => {
      const s = ev.target.closest("[data-s]"), l = ev.target.closest("[data-lado]"), q = ev.target.closest("[data-quitar]");
      if (s) { const f = s.closest("[data-prueba]"); marcar(f, s.dataset.s); if (s.dataset.s !== "ok") $("input", f).focus(); cambio(); }
      if (l) { lado = l.dataset.lado; fisico(); }
      if (q) { rev.defectos.splice(+q.dataset.quitar, 1); fisico(); cambio(); }
    });
    $("#todas", v).onclick = () => { $$("[data-prueba]", v).forEach((f) => rev.pruebas[f.dataset.prueba]?.s || marcar(f, "ok")); cambio(); };

    // ---------- detalles físicos ----------
    const modelo = () => modeloDe(e) || modelById("15");
    // Las marcas se guardan sobre un cuerpo de 184 de ancho; phone.js las ajusta a cada modelo.
    const escala = () => (phoneDefects.pos(modelo(), { x: 200, y: 0 }).x - 100) / 100;
    function fisico() {
      $$("[data-lado]", v).forEach((b) => b.setAttribute("aria-pressed", b.dataset.lado === lado));
      $("#telefono", v).innerHTML = dibujo(e, lado, rev.defectos) + rev.defectos.map((d, i) => { if (d.view !== lado) return ""; const p = phoneDefects.pos(modelo(), d); return `<span class="p-punto ${d.sev}" style="left:${p.x / 2}%;top:${p.y / 4.1}%">${i + 1}</span>`; }).join("");
      $("#detalles", v).innerHTML = rev.defectos.length ? rev.defectos.map((d, i) => `<div class="defect ${d.sev}" style="cursor:default"><span class="n">${i + 1}</span><div><b>${esc(d.title)}</b><span>${esc([d.desc, d.view === "back" ? "Atrás" : "Frente"].filter(Boolean).join(" · "))}</span></div><button type="button" class="enlace" data-quitar="${i}" aria-label="Quitar ${esc(d.title)}">Quitar</button></div>`).join("") : `<p class="muted">Sin detalles marcados.</p>`;
    }
    $("#telefono", v).onclick = (ev) => {
      if (cerrado) return;
      const r = $("#telefono", v).getBoundingClientRect(), limite = (n, m) => Math.max(0, Math.min(m, Math.round(n)));
      const x = limite(100 + (((ev.clientX - r.left) / r.width) * 200 - 100) / escala(), 200), y = limite(((ev.clientY - r.top) / r.height) * 410, 410), vista = lado;
      const w = abrir(`<h2 class="title-md">¿Qué tiene ahí?</h2><form><div class="campos">${campo("type", "Tipo", { opciones: Object.entries(TIPO) })}${campo("sev", "Importancia", { opciones: [["minor", "Leve"], ["major", "Notorio"]] })}</div>
        ${campo("title", "Título", { valor: "", ayuda: "Rayón fino en la tapa", obligatorio: true, max: 80 })}${campo("desc", "Descripción", { ayuda: "Solo se ve con luz directa", max: 240 })}<div class="flex fin"><button class="btn primary">Agregar</button></div></form>`, { ancho: 560 });
      $("form", w).onsubmit = (x2) => { x2.preventDefault(); rev.defectos.push({ view: vista, x, y, ...datosDe(x2.target) }); cerrar(); fisico(); cambio(); };
    };

    // ---------- fotos ----------
    function fotos() {
      const l = e.archivos.filter((x) => x.tipo === "foto");
      $("#fotos", v).innerHTML = l.map((x) => `<figure><a href="${PANEL.enlace("archivos/" + x.id)}" target="_blank" rel="noopener"><img src="${PANEL.enlace("archivos/" + x.id)}" alt="${esc(x.titulo)}" loading="lazy"></a>${cerrado ? "" : `<figcaption><button type="button" class="p-ojo" data-ver="${x.id}" aria-pressed="${!!x.publica}">${x.publica ? "👁 En la página" : "Privada"}</button><button type="button" class="enlace" data-borrar="${x.id}">Borrar</button></figcaption>`}</figure>`).join("");
    }
    const borrar = (b, i) => hacer(b, async () => { if (await preguntar({ titulo: "¿Borrar este archivo?", texto: "También se borra de la carpeta.", boton: "Borrar" })) recargar(await api(`archivos/${i}/borrar`, {})); });
    $("#fotos", v).onclick = (ev) => {
      const o = ev.target.closest("[data-ver]"), b = ev.target.closest("[data-borrar]");
      if (o) hacer(o, async () => recargar(await api("archivos/" + o.dataset.ver, { publica: o.getAttribute("aria-pressed") !== "true" })));
      if (b) borrar(b, b.dataset.borrar);
    };
    async function subir(input, tipo) {
      const l = [...input.files]; input.value = "";
      await guardar().catch(() => {});
      for (const [i, f] of l.entries()) {
        marca(`Subiendo ${i + 1} de ${l.length}…`);
        try { if (f.size > 40e6) throw new Error("pesa más de 40 MB."); recargar(await api(`equipos/${id}/archivos?tipo=${tipo}&nombre=${encodeURIComponent(f.name.slice(0, 110))}`, f)); }
        catch (x) { aviso(`${f.name}: ${x.message}`); }
      }
      marca("");
    }
    $("#subir", v).onchange = (ev) => subir(ev.target, "foto");
    $("#carpeta", v).onclick = (ev) => hacer(ev.target, async () => aviso("Carpeta: " + (await api(`equipos/${id}/carpeta`, {})).carpeta));
    $("#camara", v).onclick = (ev) => hacer(ev.target, async () => {
      let flujo;
      try { flujo = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 } } }); }
      catch { throw new Error("No se pudo abrir la cámara. Revisa el permiso del navegador o sube las fotos."); }
      const w = abrir(`<h2 class="title-md">Tomar fotos</h2><video autoplay playsinline muted class="p-video"></video><div class="flex fin"><button class="btn primary">Tomar foto</button></div>`, { cerrar: () => flujo.getTracks().forEach((t) => t.stop()) });
      const video = $("video", w); video.srcObject = flujo;
      $("button", w).onclick = (x) => hacer(x.target, async () => {
        const c = document.createElement("canvas"); c.width = video.videoWidth; c.height = video.videoHeight; c.getContext("2d").drawImage(video, 0, 0);
        const foto = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.92));
        recargar(await api(`equipos/${id}/archivos?tipo=foto&nombre=camara`, foto)); aviso("Foto guardada");
      });
    });

    colores(); fisico(); fotos(); lateral();
    abierto = { soltar: () => guardar().catch((x) => aviso("No se guardó: " + x.message)) };
  }

  // ---------------------------------------------------------------- ficha imprimible
  function verFicha(e) {
    const a = e.analisis, r = e.revision, ser = (e.informe?.piezas || []).filter((p) => p.serial), HIST = Object.fromEntries(HISTORIAL);
    const tabla = (f) => `<table>${f.map(([k, x]) => `<tr><th>${esc(k)}</th><td>${esc(x ?? "–")}</td></tr>`).join("")}</table>`;
    return verDocumento(null, `<header><div><h1>Ficha técnica</h1><p>${esc(e.nombre)} · ${esc(e.sku)}</p></div><p>${fecha(new Date().toISOString())}</p></header>
      <h2>Equipo</h2>${tabla([["IMEI", e.imei], ["IMEI 2", e.imei2 || "–"], ["Número de serie", e.serie || "–"], ["Capacidad", e.capacidad || "–"], ["Color", e.color_nombre || "–"], ["iOS", e.informe?.equipo.ios || "–"], ["Batería", a.salud ? `${a.salud} %${a.saludEstimada ? " (estimado)" : ""}` : "–"], ["Ciclos", e.informe?.bateria.ciclos ?? "–"], ["Calificación", e.calidad || "–"], ["Pantalla", `${a.pantalla.estado}. ${a.pantalla.detalle}`]])}
      <h2>Pruebas</h2>${tabla(Object.entries(PANEL.opciones.pruebas).map(([k, n]) => { const p = r.pruebas[k]; return [n, p ? { ok: "Bien", warn: "Con detalle", bad: "Falla" }[p.s] + (p.nota ? ": " + p.nota : "") : "Sin probar"]; }))}
      <h2>Piezas</h2>${tabla(Object.entries(PANEL.opciones.piezas).map(([k, n]) => [n, HIST[r.piezas[k] || ""]]))}
      ${ser.length ? `<h2>Números de pieza leídos</h2>${tabla(ser.map((p) => [p.label, p.serial]))}<p>Un número identifica la pieza, pero no prueba que sea la original de fábrica.</p>` : ""}
      <h2>Detalles físicos</h2>${r.defectos.length ? tabla(r.defectos.map((d) => [d.title, d.desc || "–"])) : "<p>Sin detalles visibles.</p>"}`);
  }

  PANEL.equipos = { soltar, lista, detalle };
})();
