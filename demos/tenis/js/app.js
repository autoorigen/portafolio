// Páginas de la tienda. Cada dirección (#/…) tiene su función.
{
  const cont = document.getElementById("contenido");
  let apagar = () => {}, rutaActual = null;
  const colorDe = (p, nombre) => p.colores.find((c) => c.nombre === nombre) || p.colores[0];
  const pintarFondo = (el, c) => { el.style.setProperty("--fondo", c.fondo); el.style.setProperty("--tinta", tinta(c.fondo)); };
  const estiloFondo = (c) => `--fondo:${c.fondo};--tinta:${tinta(c.fondo)}`;
  const letra = (id) => `font-family:'${linea(id).letra}',Impact,sans-serif`;
  const valorDom = (z) => z.precio == null ? "Se cotiza" : pesos(z.precio);
  const opcionesZona = (sel = "") => `<option value="">Escoge tu zona</option>` + ZONAS.map((m) => `<optgroup label="${esc(m.municipio)}">${m.zonas.map((z) => `<option value="${z.id}" ${z.id === sel ? "selected" : ""}>${esc(z.nombre)} (${valorDom(z)})</option>`).join("")}</optgroup>`).join("");
  const recordar = (k, v) => { try { v === undefined ? 0 : localStorage.setItem("tenis_" + k, v); return localStorage.getItem("tenis_" + k) || ""; } catch { return ""; } };

  const tarjeta = (p, k = 0) => { const c = p.colores[k % p.colores.length]; return `<a class="tarjeta" href="#/tenis/${p.id}" style="${estiloFondo(c)}">
    ${dibujar(p, c)}<span class="tarjeta-nombre" style="${letra(p.linea)}">${esc(p.nombre)}</span><span>${esc(linea(p.linea).nombre)}</span>
    <span class="tarjeta-pie"><span>${p.colores.length} colores</span><b>${textoPrecio(p)}</b></span></a>`; };

  const catalogo = (filtro) => `<section class="catalogo" id="catalogo"><div class="banda titulo-fila"><h2>${filtro ? esc(linea(filtro).nombre) : "Todos los tenis"}</h2>
    <nav class="filtros" aria-label="Marcas"><a href="#/catalogo" ${!filtro ? 'aria-current="page"' : ""}>Todos</a>${LINEAS.map((l) => `<a href="#/linea/${l.id}" ${filtro === l.id ? 'aria-current="page"' : ""}>${esc(l.nombre)}</a>`).join("")}</nav>
    ${filtro ? `<p class="entrada">${esc(linea(filtro).frase)}</p>` : ""}</div>
    <div class="rejilla">${PRODUCTOS.filter((p) => !filtro || p.linea === filtro).map((p) => tarjeta(p)).join("")}</div></section>`;

  const pasos = `<section class="banda pasos"><h2>Primero confirmamos, después pagas</h2><ol>
    <li><b>Escoges</b>Tenis, color, talla y la zona donde lo recibes.</li>
    <li><b>Preguntamos</b>Le escribimos al proveedor para saber si tiene tu par.</li>
    <li><b>Pagas</b>Solo si lo hay. Ves el precio y el total con el domicilio.</li>
    <li><b>Te llega</b>Sale desde Envigado hacia el área metropolitana.</li></ol></section>`;

  const domicilios = () => { const max = Math.max(...ZONAS.flatMap((m) => m.zonas.map((z) => z.precio || 0))); return `<section class="domicilios" id="domicilios"><div class="banda"><h2>¿Cuánto vale el domicilio?</h2>
    <p class="entrada">Todos salen desde Envigado. El precio depende de dónde estés.</p>
    <div class="tarifas">${ZONAS.map((m) => m.zonas.map((z) => `<div class="tarifa"><span class="tarifa-zona"><b>${esc(m.municipio)}</b>${m.zonas.length > 1 ? `<small>${esc(z.nombre)}</small>` : ""}</span><span class="tarifa-barra"><i style="width:${z.precio ? z.precio / max * 100 : 0}%"></i></span><b class="tarifa-valor">${valorDom(z)}</b></div>`).join("")).join("")}</div>
    <p class="nota">Tarifas estimadas. Las confirmamos antes de que pagues.</p></div></section>`; };

  const coleccion = `<section class="coleccion"><div class="banda"><h2>Colección</h2><p>Pares especiales para coleccionistas. Esta parte de la tienda viene después.</p></div></section>`;

  const paginas = {
    "": () => { cont.innerHTML = `<div id="portada"></div>${catalogo()}${pasos}${domicilios()}${coleccion}`; apagar = Portada.montar(document.getElementById("portada")); },
    catalogo: () => { cont.innerHTML = catalogo() + pasos; },
    linea: (id) => { if (!linea(id)) return noEsta(); cont.innerHTML = catalogo(id) + pasos; },
    domicilios: () => { cont.innerHTML = domicilios() + pasos; },

    tenis(id) {
      const p = producto(id); if (!p) return noEsta();
      let color = p.colores[0], talla = null;
      cont.innerHTML = `<article class="ficha"><div class="ficha-foto"><div class="ficha-nombre" aria-hidden="true" style="${letra(p.linea)}">${esc(p.nombre)}</div><div class="ficha-dibujo"></div></div>
        <form class="ficha-datos" id="form-pedido" novalidate><h1>${esc(linea(p.linea).nombre)} ${esc(p.nombre)}</h1><p class="precio">${textoPrecio(p)}</p><p>${esc(p.resumen)}</p>
        <fieldset><legend>Color: <span id="color-nombre"></span></legend><div class="colores">${p.colores.map((c, k) => `<label class="color"><input type="radio" name="color" value="${k}" ${k ? "" : "checked"}><span style="background:linear-gradient(135deg,${c.m.base} 50%,${c.m.panel || c.m.franjas || c.m.franja || c.m.talon} 50%)"></span><em class="solo-lector">${esc(c.nombre)}</em></label>`).join("")}</div></fieldset>
        <fieldset><legend>Talla</legend><div class="tallas">${p.tallas.map((t) => `<label><input type="radio" name="talla" value="${t}"><span>${t}</span></label>`).join("")}</div></fieldset>
        <label class="campo" for="zona">¿Dónde lo recibes?<select id="zona">${opcionesZona(recordar("zona"))}</select></label>
        <div class="dos"><label class="campo" for="nombre">Nombre<input id="nombre" autocomplete="name" maxlength="60"></label>
        <label class="campo" for="celular">Celular<input id="celular" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="300 555 0000"></label></div>
        <label class="acepto" for="acepto"><input type="checkbox" id="acepto"> Autorizo usar mis datos solo para este pedido.</label>
        <div class="cuenta" id="cuenta"></div>
        <p class="error" id="error" role="alert"></p>
        <button class="boton grande">${TIENDA.inventarioPropio ? "Continuar" : "Preguntar si lo hay"}</button>
        ${TIENDA.inventarioPropio ? "" : `<p class="nota">Todavía no pagas nada.</p>`}</form></article>
        <section class="banda detalle"><div><h2>De dónde viene</h2><p>${esc(p.idea)}</p><h3>Fíjate</h3><p>${esc(p.fijate)}</p><h3>Cómo cuidarlos</h3><p>${esc(p.cuidado)}</p></div>
        <dl>${Object.entries(p.ficha).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></section>
        ${p.foto ? `<figure class="foto-real"><img loading="lazy" src="${esc(recurso("assets/fotos/" + p.foto.archivo))}" alt="Foto de unos ${esc(linea(p.linea).nombre)} ${esc(p.nombre)}"><figcaption>Foto de referencia, no es el par en venta. ${esc(p.foto.autor)}, <a href="${esc(p.foto.enlace)}" target="_blank" rel="noopener">Wikimedia Commons</a>, ${esc(p.foto.licencia)}.</figcaption></figure>` : ""}
        <section class="catalogo"><div class="banda titulo-fila"><h2>Más de ${esc(linea(p.linea).nombre)}</h2></div><div class="rejilla dos-col">${PRODUCTOS.filter((x) => x.linea === p.linea && x !== p).map((x) => tarjeta(x)).join("")}</div></section>`;
      const f = document.getElementById("form-pedido"), $ = (i) => document.getElementById(i);
      const visor = VisorFicha(cont.querySelector(".ficha-dibujo"), p, color); apagar = () => visor.cerrar();
      const ver = () => { pintarFondo(cont.querySelector(".ficha"), color); $("color-nombre").textContent = color.nombre; };
      const cuenta = () => { const z = zona($("zona").value); $("cuenta").innerHTML = !z ? "" : p.precio == null || z.precio == null ? `<span>Domicilio ${z.precio == null ? "por cotizar" : pesos(z.precio)}${p.precio == null ? ". El precio del par te lo damos al confirmar que lo hay" : ""}.</span>` : `<span>Tenis ${pesos(p.precio)} + domicilio ${pesos(z.precio)}</span><b>${pesos(p.precio + z.precio)}</b>`; };
      f.onchange = (e) => { if (e.target.name === "color") { color = p.colores[+e.target.value]; ver(); visor.color(color); } if (e.target.name === "talla") talla = +e.target.value; if (e.target.id === "zona") { recordar("zona", e.target.value); cuenta(); } };
      f.onsubmit = (e) => {
        e.preventDefault();
        const nombre = $("nombre").value.trim(), celular = $("celular").value.replace(/\D/g, "").replace(/^57(?=3\d{9}$)/, "");
        const falta = !talla ? "Escoge tu talla." : !$("zona").value ? "Escoge la zona donde lo recibes." : nombre.length < 2 ? "Escribe tu nombre." : !/^3\d{9}$/.test(celular) ? "Escribe un celular de 10 números que empiece por 3." : !$("acepto").checked ? "Necesitamos tu autorización para usar tus datos en este pedido." : "";
        $("error").textContent = falta; if (falta) return;
        location.hash = "#/pedido/" + Pedidos.crear({ productoId: p.id, color: color.nombre, talla, zonaId: $("zona").value, nombre, celular }).id;
      };
      ver(); cuenta();
    },

    pedido(id) {
      const o = Pedidos.uno(id); if (!o) return noEsta("No encontramos ese pedido en este equipo.");
      const p = producto(o.productoId), c = colorDe(p, o.color), z = zona(o.zonaId);
      const recibo = `<dl class="recibo"><div><dt>${esc(p.nombre)}, ${esc(o.color)}, talla ${o.talla}</dt><dd>${o.precio == null ? "Por confirmar" : pesos(o.precio)}</dd></div>
        <div><dt>Domicilio a ${esc(z.municipio)}</dt><dd>${o.domicilio == null ? "Por cotizar" : pesos(o.domicilio)}</dd></div>${Pedidos.total(o) == null ? "" : `<div class="total"><dt>Total</dt><dd>${pesos(Pedidos.total(o))}</dd></div>`}</dl>`;
      const wa = TIENDA.whatsapp ? `<a class="boton claro" target="_blank" rel="noopener" href="https://wa.me/${TIENDA.whatsapp}?text=${encodeURIComponent("Hola, pregunto por mi pedido " + o.id)}">Escribir por WhatsApp</a>` : "";
      const vista = {
        consultando: () => `<h1>Estamos preguntando por tu par</h1><p>Ya tenemos tu pedido. Le estamos escribiendo al proveedor para confirmar que hay talla ${o.talla} en ese color. Esta pantalla cambia sola apenas responda.</p><p class="espera">Llevas esperando <b id="reloj">0:00</b></p>${recibo}<p class="nota">Todavía no has pagado nada. Si cierras, lo encuentras en Mis pedidos.</p>${wa}`,
        otra_talla: () => `<h1>Lo hay, pero en talla ${o.tallaOfrecida}</h1><p>El proveedor no tiene la ${o.talla}. ¿Te sirve la ${o.tallaOfrecida}?</p>${recibo}<div class="fila"><button class="boton" data-accion="aceptar">Sí, quiero la ${o.tallaOfrecida}</button><a class="boton claro" href="#/catalogo">Ver otros tenis</a></div>`,
        agotado: () => `<h1>Este par se agotó</h1><p>El proveedor no lo tiene en talla ${o.talla}. No se te cobró nada.</p><div class="fila"><a class="boton" href="#/linea/${p.linea}">Ver parecidos</a><a class="boton claro" href="#/tenis/${p.id}">Probar otro color o talla</a></div>`,
        disponible: () => `<h1>¡Sí lo hay!</h1><p>El proveedor confirmó tu par. Revisa el total y dinos a dónde lo llevamos.</p>${recibo}<form id="form-pago" novalidate><label class="campo" for="direccion">Dirección en ${esc(z.municipio)}<input id="direccion" autocomplete="street-address" maxlength="120" placeholder="Calle, número, apto y barrio"></label>
          <p class="error" id="error" role="alert"></p>${TIENDA.demo ? `<button class="boton grande">Simular el pago de ${pesos(Pedidos.total(o))}</button><p class="nota">Pago de prueba: no se cobra nada.</p>` : `<p class="error">El pago en línea todavía no está conectado.</p>`}</form>`,
        pagado: () => `<h1>¡Listo, ${esc(o.nombre.split(" ")[0])}!</h1><p>Vamos a enviar tu par a ${esc(o.direccion)}, ${esc(z.municipio)}.</p>${recibo}<a class="boton" href="#/catalogo">Seguir mirando</a>${TIENDA.demo ? `<p class="nota">Pedido de prueba: no se cobró ni se envía nada.</p>` : ""}`,
      }[o.estado]();
      const demo = TIENDA.demo && ["consultando"].includes(o.estado) ? `<aside class="demo"><b>Para probar:</b> abre el <a href="#/panel">panel del proveedor</a> y responde este pedido.</aside>` : "";
      cont.innerHTML = `<section class="pedido ${o.estado}" style="${estiloFondo(c)}"><div class="pedido-dibujo">${dibujar(p, c)}<div class="piso"></div></div><div class="pedido-texto" aria-live="polite">${vista}<p class="nota">Pedido ${esc(o.id)}</p>${demo}</div></section>`;
      const r = document.getElementById("reloj");
      if (r) { const t = () => { const s = Math.max(0, Math.floor((Date.now() - o.creado) / 1000)); r.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; }; t(); const k = setInterval(t, 1000); apagar = () => clearInterval(k); }
      cont.querySelector("[data-accion=aceptar]")?.addEventListener("click", () => Pedidos.aceptarTalla(id));
      const f = document.getElementById("form-pago");
      if (f) f.onsubmit = (e) => { e.preventDefault(); if (!TIENDA.demo) return; const direccion = document.getElementById("direccion").value.trim(); if (direccion.length < 6) { document.getElementById("error").textContent = "Escribe la dirección completa."; return; } Pedidos.pagar(id, { direccion }); };
    },

    pedidos() {
      const l = Pedidos.todos();
      cont.innerHTML = `<section class="banda lista"><h1>Mis pedidos</h1>${l.length ? l.map((o) => { const p = producto(o.productoId), c = colorDe(p, o.color); return `<a class="renglon" href="#/pedido/${o.id}"><span class="mini" style="${estiloFondo(c)}">${dibujar(p, c)}</span><span><b>${esc(p.nombre)}, talla ${o.talla}</b><br>${ESTADOS[o.estado]}</span></a>`; }).join("") : `<p>Aún no has pedido ningún tenis.</p><a class="boton" href="#/catalogo">Ver tenis</a>`}</section>`;
    },

    // Panel interno. En la tienda real va aparte y con usuario y clave.
    panel() {
      if (!TIENDA.demo) return noEsta();
      const l = Pedidos.todos();
      cont.innerHTML = `<section class="banda lista"><h1>Panel del proveedor</h1><p class="entrada">Aquí respondes tú. Escríbele al proveedor y marca lo que te diga: la pantalla del cliente cambia sola.</p>${l.length ? l.map((o) => {
        const p = producto(o.productoId), c = colorDe(p, o.color), z = zona(o.zonaId), abierto = o.estado === "consultando";
        return `<article class="orden" data-id="${esc(o.id)}"><span class="mini" style="${estiloFondo(c)}">${dibujar(p, c)}</span><div><h2>${esc(linea(p.linea).nombre)} ${esc(p.nombre)}, talla ${o.talla}</h2><p>${esc(o.color)}. Para ${esc(o.nombre)}, ${esc(o.celular)}, en ${esc(z.municipio)}${z.nombre.startsWith("Tod") ? "" : ` (${esc(z.nombre)})`}.</p><p><b>${ESTADOS[o.estado]}</b></p>
        ${abierto ? `${o.precio == null ? `<label class="campo" for="pre-${esc(o.id)}">Precio del par para el cliente<input id="pre-${esc(o.id)}" data-pre inputmode="numeric" placeholder="Ej. 350000"></label>` : ""}${o.domicilio == null ? `<label class="campo" for="dom-${esc(o.id)}">Valor del domicilio<input id="dom-${esc(o.id)}" data-dom inputmode="numeric" placeholder="20000"></label>` : ""}
          <div class="fila"><a class="boton claro" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(Pedidos.mensajeProveedor(o))}">Preguntar por WhatsApp</a><button class="boton" data-r="si">Sí hay</button><button class="boton claro" data-r="no">No hay</button></div>
          <div class="fila"><label class="campo corto" for="ot-${esc(o.id)}">Hay en otra talla<select id="ot-${esc(o.id)}" data-otra><option value="">Escoge</option>${p.tallas.filter((t) => t !== o.talla).map((t) => `<option>${t}</option>`).join("")}</select></label><button class="boton claro" data-r="otra">Ofrecer esa talla</button></div><p class="error" role="alert"></p>` : ""}
        <a href="#/pedido/${o.id}">Ver lo que ve el cliente</a></div></article>`; }).join("") : `<p>No hay pedidos. Haz uno de prueba desde el catálogo.</p>`}</section>`;
      cont.querySelector(".lista").onclick = (e) => {
        const b = e.target.closest("[data-r]"); if (!b) return;
        const a = b.closest(".orden"), id = a.dataset.id, num = (s) => { const q = a.querySelector(s)?.value.replace(/\D/g, ""); return q ? +q : undefined; }, v = { precio: num("[data-pre]"), domicilio: num("[data-dom]") };
        try { if (b.dataset.r === "si") Pedidos.hay(id, v); else if (b.dataset.r === "no") Pedidos.noHay(id); else Pedidos.hayOtraTalla(id, +a.querySelector("[data-otra]").value, v); }
        catch (x) { a.querySelector(".error").textContent = x.message + "."; }
      };
    },
  };
  const ESTADOS = { consultando: "Preguntando al proveedor", otra_talla: "Se ofreció otra talla", disponible: "Disponible, falta el pago", agotado: "Agotado", pagado: TIENDA.demo ? "Pago simulado" : "Pagado" };
  const noEsta = (t = "Esta página no existe.") => { cont.innerHTML = `<section class="banda lista"><h1>No está</h1><p>${esc(t)}</p><a class="boton" href="#/catalogo">Ver tenis</a></section>`; };

  const ir = (mover = true) => {
    const [nombre = "", id] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    apagar(); apagar = () => {}; rutaActual = nombre;
    (Object.hasOwn(paginas, nombre) ? paginas[nombre] : () => noEsta())(id);
    if (mover) { scrollTo(0, 0); cont.focus({ preventScroll: true }); }
  };
  window.addEventListener("hashchange", () => ir());
  window.addEventListener("pedidos", () => { if (["pedido", "pedidos", "panel"].includes(rutaActual)) ir(false); });

  document.title = TIENDA.nombre + " | Tenis en el Valle de Aburrá";
  document.getElementById("marca").textContent = TIENDA.nombre;
  document.getElementById("aviso-demo").hidden = !TIENDA.demo;
  document.getElementById("pie").innerHTML = `<div class="banda"><b class="pie-marca">${esc(TIENDA.nombre)}</b><p>${esc(TIENDA.ciudad)}. Domicilios en el área metropolitana.</p><p class="legal">Tienda independiente, sin afiliación con Adidas, Nike ni Puma. Los nombres y marcas son de sus dueños. Los modelos 3D son interpretaciones nuestras: el par real puede variar en detalles.</p>${TIENDA.demo ? `<p><a href="#/panel">Panel del proveedor (prueba)</a></p>` : ""}</div>`;
  ir(false);
}
