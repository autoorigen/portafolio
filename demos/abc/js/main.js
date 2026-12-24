/* ABC en casa · interacción de la página principal */
(function () {
  const cfg = window.ABC || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Año en el pie
  const anio = $("#anio"); if (anio) anio.textContent = new Date().getFullYear();

  // Menú móvil
  const toggle = $(".menu-toggle"), menu = $("#menu");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const abierto = menu.classList.toggle("abierto");
      toggle.setAttribute("aria-expanded", abierto);
    });
    $$("#menu a").forEach((a) => a.addEventListener("click", () => { menu.classList.remove("abierto"); toggle.setAttribute("aria-expanded", false); }));
  }

  // Enlaces de WhatsApp e Instagram
  const waLink = (texto) => `https://wa.me/${cfg.whatsapp}${texto ? "?text=" + encodeURIComponent(texto) : ""}`;
  $$(".js-whatsapp").forEach((a) => { a.href = waLink("Hola ABC en casa, quiero información."); a.target = "_blank"; a.rel = "noopener"; });
  $$(".js-instagram").forEach((a) => { a.href = `https://instagram.com/${cfg.instagram}`; a.textContent = "@" + cfg.instagram; a.target = "_blank"; a.rel = "noopener"; });


  // Hero animado: el logo se transforma en bloques, trabajos con notas y el plan semanal
  const art = $("#hero-art");
  if (art) {
    const orden = ["logo", "estimulacion", "proyectos", "planes"];
    const dur = { logo: 3200, estimulacion: 6000, proyectos: 5200, planes: 5200 };
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0, timer = null;
    const mostrar = (nombre) => {
      i = orden.indexOf(nombre);
      $$(".escena", art).forEach((e) => {
        const on = e.dataset.esc === nombre;
        if (on) { e.classList.remove("activa"); void e.offsetWidth; } // reinicia las animaciones
        e.classList.toggle("activa", on);
      });
      $$("[data-ir]", art).forEach((b) => b.setAttribute("aria-pressed", b.dataset.ir === nombre));
      clearTimeout(timer);
      if (!quieto) timer = setTimeout(() => mostrar(orden[(i + 1) % orden.length]), dur[nombre]);
    };
    $$("[data-ir]", art).forEach((b) => b.addEventListener("click", () => mostrar(b.dataset.ir)));
    mostrar("logo");
  }

  // Planes
  const lista = $("#lista-planes");
  if (lista && cfg.planes) {
    lista.innerHTML = cfg.planes.map((p) => `
      <article class="card plan${p.destacado ? " destacado" : ""}">
        ${p.destacado && cfg.planes.length > 1 ? '<span class="etiqueta">Más elegido</span>' : ""}
        <h3>${esc(p.nombre)}</h3>
        <p>${esc(p.descripcion)}</p>
        <p class="precio">${esc(p.precio)} <small>${esc(p.periodo)}</small></p>
        <ul>${p.incluye.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>
        <a class="btn ${p.destacado ? "btn-primario" : "btn-oscuro"}" target="_blank" rel="noopener" href="${waLink(`Hola ABC en casa, quiero comprar el ${p.nombre} (${p.precio} ${p.periodo}).`)}">Comprar por WhatsApp</a>
      </article>`).join("");
  }

  // Evidencias
  const galeria = $("#galeria");
  const fotoHTML = (e) => e.foto
    ? `<img src="${esc(e.foto)}" alt="${esc(e.titulo)}" loading="lazy">`
    : `<span style="font-size:64px" aria-hidden="true">${e.emoji || "📷"}</span>`;
  if (galeria && cfg.evidencias) {
    galeria.innerHTML = cfg.evidencias.map((e, i) => `
      <figure class="evidencia" data-cat="${esc(e.categoria)}" data-i="${i}" tabindex="0" role="button" aria-label="Ver ${esc(e.titulo)}">
        <div class="foto" style="--bg:${esc(e.color)}22">${fotoHTML(e)}</div>
        <figcaption><b>${esc(e.titulo)}</b><span>${esc(e.desc)}</span></figcaption>
      </figure>`).join("");
  }

  // Filtros
  $$(".filtro").forEach((b) => b.addEventListener("click", () => {
    $$(".filtro").forEach((x) => x.setAttribute("aria-pressed", x === b));
    const f = b.dataset.filtro;
    $$(".evidencia").forEach((el) => { el.hidden = f !== "todas" && el.dataset.cat !== f; });
  }));

  // Lightbox
  const lb = $("#lightbox");
  let ultimoFoco = null;
  const abrir = (i) => {
    const e = cfg.evidencias[i];
    ultimoFoco = document.activeElement;
    $("#lb-foto").innerHTML = fotoHTML(e);
    $("#lb-foto").style.background = e.color + "22";
    $("#lb-titulo").textContent = e.titulo;
    $("#lb-desc").textContent = e.desc;
    lb.classList.add("abierto");
    $(".cerrar", lb).focus();
  };
  const cerrar = () => { lb.classList.remove("abierto"); if (ultimoFoco) ultimoFoco.focus(); };
  if (lb) {
    galeria.addEventListener("click", (ev) => { const f = ev.target.closest(".evidencia"); if (f) abrir(f.dataset.i); });
    galeria.addEventListener("keydown", (ev) => { const f = ev.target.closest(".evidencia"); if (f && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); abrir(f.dataset.i); } });
    $(".cerrar", lb).addEventListener("click", cerrar);
    lb.addEventListener("click", (ev) => { if (ev.target === lb) cerrar(); });
    document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && lb.classList.contains("abierto")) cerrar(); });
  }

  // Botones de servicio que preseleccionan el formulario
  $$("[data-servicio]").forEach((a) => a.addEventListener("click", () => {
    const sel = $("#servicio");
    [...sel.options].forEach((o) => { if (o.text.startsWith(a.dataset.servicio)) sel.value = o.value; });
  }));

  // Formulario de contacto → abre WhatsApp con el mensaje armado
  const form = $("#form-contacto");
  if (form) form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const d = new FormData(form);
    const msg = $("#mensaje-form");
    if (!d.get("nombre").trim()) { msg.style.color = "#c0392b"; msg.textContent = "Escribe tu nombre, por favor."; $("#nombre").focus(); return; }
    const texto = `Hola ABC en casa, soy ${d.get("nombre")}. Me interesa: ${d.get("servicio")}.` +
      (d.get("edad") ? ` Edad: ${d.get("edad")}.` : "") + (d.get("mensaje") ? ` ${d.get("mensaje")}` : "");
    msg.style.color = ""; msg.textContent = "¡Gracias! Te llevamos a WhatsApp para enviar tu mensaje.";
    window.open(waLink(texto), "_blank", "noopener");
  });
})();
