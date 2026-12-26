// =========================================================
// Encabezado, pie de página, fondo animado y micro-interacciones
// =========================================================
(function () {
  const page = document.body.dataset.page || "";
  const links = [
    ["index.html", "Inicio", "home"],
    ["iphone.html", "iPhone", "iphone"],
    ["accesorios.html", "Accesorios", "accesorios"],
    ["protector-personalizado.html", "Protector a tu gusto", "protector"],
    ["tecnologia.html", "Audio y cámaras", "tecnologia"],
    ["reparacion.html", "Servicio técnico", "reparacion"],
  ];

  window.ICON = {
    arrow: `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
    wa: `<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>`,
    menu: `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
    close: `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>`,
    rotate: `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 15.5-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16M3 21v-5h5"/></svg>`,
    zoom: `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 4 6v6c0 5 3.4 8.3 8 9 4.6-.7 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4" stroke-linecap="round"/></svg>`,
  };

  const header = `
    <header class="site-header container">
      <nav class="nav glass">
        <a class="logo" href="index.html"><span class="logo-mark">T</span><span class="chrome-text">${STORE.name}</span></a>
        <div class="nav-links" id="navLinks">
          ${links.map(([h, t, k]) => `<a href="${h}" class="${k === page ? "active" : ""}">${t}</a>`).join("")}
        </div>
        <div class="flex" style="gap:8px">
          <a class="btn sm primary cta-wa" target="_blank" rel="noopener" href="${waLink("Hola, quiero más información")}">${ICON.wa} WhatsApp</a>
          <button class="btn sm icon burger" id="burger" aria-label="Menú">${ICON.menu}</button>
        </div>
      </nav>
    </header>`;

  const footer = `
    <footer class="site-footer container">
      <div class="footer-inner glass">
        <div>
          <a class="logo" href="index.html"><span class="logo-mark">T</span><span class="chrome-text">${STORE.name}</span></a>
          <p class="small" style="margin-top:14px">${STORE.slogan}. ${STORE.address}, ${STORE.city}.</p>
          <p class="small muted">${STORE.hours}</p>
          <span class="placeholder-note">Las imágenes de equipos son modelos 3D propios, de referencia.</span>
        </div>
        <div><h4>Tienda</h4><a href="iphone.html">iPhone nuevos</a><a href="iphone.html?tipo=usados">iPhone usados</a><a href="accesorios.html">Accesorios</a><a href="tecnologia.html">Audio y cámaras</a></div>
        <div><h4>Servicios</h4><a href="reparacion.html">Servicio técnico</a><a href="protector-personalizado.html">Protector a tu gusto</a><a href="reparacion.html#cotizar">Cotizar reparación</a><a href="reparacion.html#domicilio">Recogida a domicilio</a></div>
        <div><h4>Contacto</h4><a target="_blank" rel="noopener" href="${waLink("Hola")}">WhatsApp</a><a href="${STORE.instagram}">Instagram</a></div>
      </div>
      <p class="small muted" style="text-align:center;margin-top:22px">© ${new Date().getFullYear()} ${STORE.name}. iPhone es una marca de Apple Inc. Tienda independiente, sin afiliación con Apple.</p>
      <p style="text-align:center;margin-top:14px"><a class="btn sm" href="administracion.html" rel="nofollow">Administración</a></p>
    </footer>`;

  document.body.insertAdjacentHTML("afterbegin", `<div class="bg-fx"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div><div class="grid"></div></div>${header}`);
  document.body.insertAdjacentHTML("beforeend", footer + `<div class="toast" id="toast"></div>`);

  document.getElementById("burger").addEventListener("click", () => document.getElementById("navLinks").classList.toggle("open"));

  // Ripple en todos los botones .btn (también los que se crean después)
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn");
    if (!b) return;
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
    const sp = document.createElement("span");
    sp.className = "ripple";
    sp.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(sp);
    setTimeout(() => sp.remove(), 700);
  });

  // Reveal al hacer scroll
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { threshold: 0.12 });
  window.observeReveal = (root = document) => root.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
  observeReveal();

  // Inclinación 3D sutil en tarjetas .tilt
  document.addEventListener("pointermove", (e) => {
    const c = e.target.closest(".tilt");
    if (!c) return;
    const r = c.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
  });
  document.addEventListener("pointerout", (e) => { const c = e.target.closest(".tilt"); if (c && !c.contains(e.relatedTarget)) c.style.transform = ""; });

  window.toast = (msg) => { const t = document.getElementById("toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); };

  // Segmented control animado
  window.initSeg = (seg, onChange) => {
    const pill = document.createElement("span"); pill.className = "pill"; seg.prepend(pill);
    const move = () => { const a = seg.querySelector("button.active"); if (!a) return; pill.style.left = a.offsetLeft + "px"; pill.style.width = a.offsetWidth + "px"; };
    seg.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; seg.querySelectorAll("button").forEach((x) => x.classList.toggle("active", x === b)); move(); onChange && onChange(b.dataset.v); });
    window.addEventListener("resize", move); setTimeout(move, 50); move();
    return { move };
  };
})();
