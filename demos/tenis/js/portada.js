// ANIMACIÓN DE INICIO: cada tenis entra, se separa en capas, se vuelve a armar y le da paso al siguiente.
// Está aparte para poder reemplazarla completa sin tocar el resto de la página.
// Portada.montar(elemento) devuelve una función para apagarla.
window.Portada = {
  orden: ["superstar", "airforce", "suede", "samba", "cortez", "speedcat", "stansmith", "dunk", "palermo"],
  montar(el) {
    const lista = this.orden.map(producto).filter(Boolean), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, total = lista.length;
    let i = 0, vivo = true, auto = !quieto, visor = null, cuadro = 0, reloj = 0, ant = 0, t = 0, k = 0, abrir = false, arrastre = null, vuelta = 0, aLaVista = true;
    let fase = "quieto", tf = 0, sig = null, listoSig = false, x0 = 0, giro = -.42, medida = { w: 0, h: 0 }, piezas = null, cual = -1, tNombre = 0, vigilar = () => {};
    el.innerHTML = `<section class="portada" aria-label="Tenis destacados">
      <h1 class="solo-lector">${esc(TIENDA.nombre)}: tenis con domicilio en el área metropolitana</h1>
      <div class="ola" aria-hidden="true"></div><div class="brillo" aria-hidden="true"></div>
      <div class="palabra" aria-hidden="true"></div>
      <div class="pista"><div class="afiche"></div><svg class="guias" aria-hidden="true"></svg><div class="capas"></div></div>
      <div class="portada-texto"><p class="portada-resumen"></p><p class="capa-actual" hidden></p>
        <div class="fila"><a class="boton" href="#">Ver este tenis</a><button class="boton claro separar" type="button" disabled>Separar capas</button></div></div>
      <div class="portada-control"><button class="pausa" type="button"></button>
        <div class="puntos">${lista.map((p, n) => `<button type="button" data-k="${n}" aria-label="Mostrar ${esc(p.nombre)}"></button>`).join("")}</div></div>
    </section>`;
    const $ = (s) => el.querySelector(s), raiz = $(".portada"), palabra = $(".palabra"), pista = $(".pista"), capas = $(".capas"), guias = $(".guias"), actual = $(".capa-actual"), ola = $(".ola"), resumen = $(".portada-resumen");
    const color = (n) => lista[n].colores[0], modelo = (n) => [lista[n].id + "-0", lista[n].id, color(n).m], angosta = () => medida.w < 760;

    // El nombre llena el ancho, sin pasarse del alto. Los tamaños se miden aquí y no en cada cuadro
    const ajustar = () => {
      palabra.style.fontSize = "100px"; const letras = [...palabra.children], ancho = letras.reduce((s, q) => s + q.offsetWidth, 0);
      if (ancho) palabra.style.fontSize = Math.min(palabra.clientWidth * 96 / ancho, innerHeight * .34) + "px";
      const alto = palabra.offsetHeight; medida = { w: pista.clientWidth, h: pista.clientHeight }; raiz.style.setProperty("--alto-palabra", alto * .7 + "px");
      if (visor && medida.w) { visor.zona = Math.max(.5, 1 - alto * .6 / medida.h); visor.medir(medida.w, medida.h); } piezas = null;
    };
    const vestir = (animar) => {
      const p = lista[i], c = color(i), l = linea(p.linea);
      raiz.style.setProperty("--fondo", c.fondo); raiz.style.setProperty("--tinta", tinta(c.fondo)); palabra.style.fontFamily = `"${l.letra}", Impact, sans-serif`;
      palabra.innerHTML = [...p.nombre].map((q, n) => `<span style="--k:${n}">${q === " " ? "&nbsp;" : esc(q)}</span>`).join("");
      palabra.classList.toggle("mueve", animar); ajustar(); document.fonts.load(`20px "${l.letra}"`).then((f) => vivo && f.some((q) => q.status !== "loaded") && ajustar(), () => {});
      resumen.textContent = p.resumen; $(".boton").href = `#/tenis/${p.id}`; if (!visor) $(".afiche").innerHTML = dibujar(p, c).replace('loading="lazy"', "");
      el.querySelectorAll(".puntos button").forEach((b, n) => b.setAttribute("aria-current", n === i));
    };
    const poner = (e, prop, v) => { if (e[prop] !== v) e[prop] = v; }, rotulos = () => { poner($(".separar"), "textContent", abrir ? "Armar" : "Separar capas"); poner($(".pausa"), "textContent", auto ? "Pausar" : "Reproducir"); };

    // Nombres de las piezas: a los lados en pantallas anchas, uno por uno en el celular
    let viendo = null; const NS = "http://www.w3.org/2000/svg", nuevo = (tag, clase) => { const e = document.createElementNS(NS, tag); if (clase) e.setAttribute("class", clase); guias.append(e); return e; };
    const armarNombres = (a) => {
      guias.replaceChildren(); capas.replaceChildren(); cual = -1; if (angosta()) { piezas = { aro: nuevo("circle"), punto: nuevo("circle", "centro") }; piezas.aro.setAttribute("r", 13); piezas.punto.setAttribute("r", 4); return; }
      capas.innerHTML = a.map((p) => `<p><b>${esc(p.nombre)}</b><br>${esc(p.detalle)}</p>`).join(""); const hijos = [...capas.children], o = a.map((p, n) => ({ n, x: p.x })).sort((p, q) => p.x - q.x), mitad = Math.ceil(o.length / 2);
      o.forEach((q, r) => { hijos[q.n].className = r < mitad ? "izq" : "der"; });
      for (const lado of ["izq", "der"]) { const g = a.map((p, n) => ({ n, y: p.y })).filter((q) => hijos[q.n].className === lado).sort((p, q) => p.y - q.y); let y = 0; g.forEach((q, r) => { y = Math.max(q.y - 24, r ? y + 64 : 0); q.y = y; }); const sobra = Math.max(0, y + 58 - medida.h); g.forEach((q) => { hijos[q.n].style.top = Math.max(0, q.y - sobra) + "px"; }); }
      piezas = { l: hijos.map((c) => { const izq = c.className === "izq", X = izq ? c.offsetLeft + c.offsetWidth + 8 : c.offsetLeft - 8, y = c.offsetTop + 13, q = { ini: `M${X} ${y}H${izq ? X + 26 : X - 26}L`, linea: nuevo("path"), punto: nuevo("circle", "centro") }; q.punto.setAttribute("r", 4); return q; }) };
    };
    const nombrar = (d) => {
      const ver = k > .93 && fase === "quieto", ang = angosta(); if (ver !== viendo) { viendo = ver; capas.classList.toggle("visible", ver && !ang); guias.classList.toggle("visible", ver); actual.hidden = !(ver && ang); resumen.hidden = ver && ang; if (ver) { piezas = null; tNombre = 0; } }
      const tapa = k > .12; if (raiz.classList.contains("abierta") !== tapa) raiz.classList.toggle("abierta", tapa);
      if (!ver) return; const a = visor.anclas(); if (!piezas) armarNombres(a); tNombre += d;
      if (piezas.aro) { const n = Math.floor(tNombre / .95) % a.length, p = a[n], m = `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`; piezas.aro.setAttribute("transform", m); piezas.punto.setAttribute("transform", m); if (n !== cual) { cual = n; actual.innerHTML = `<b>${esc(p.nombre)}</b> ${esc(p.detalle)}`; } return; }
      a.forEach((p, n) => { const q = piezas.l[n], x = p.x.toFixed(1), y = p.y.toFixed(1); q.linea.setAttribute("d", `${q.ini}${x} ${y}`); q.punto.setAttribute("transform", `translate(${x} ${y})`); });
    };

    // Cambio de tenis: se arma, sale, el color nuevo cubre la pantalla y entra el siguiente
    const preparar = (n) => visor.preparar(...modelo((n + total) % total)).catch(() => {});
    const pasar = (e) => { fase = e; tf = 0; };
    const ir = (n) => {
      n = (n + total) % total; if (!visor) { i = n; vestir(!quieto); return; } if (fase !== "quieto") return;
      sig = n; listoSig = false; abrir = false; rotulos(); x0 = giro; visor.preparar(...modelo(n)).then(() => { listoSig = true; }, () => { listoSig = true; }); pasar("arma");
    };
    const tintar = (n) => { ola.style.background = color(n).fondo; ola.getAnimations().forEach((a) => a.cancel()); return ola.animate([{ transform: "scale(0)" }, { transform: "scale(1)" }], { duration: 620, easing: "cubic-bezier(.5, 0, .2, 1)", fill: "forwards" }); };
    const cambiar = () => { const n = sig; i = n; k = 0; const [id, m, c] = modelo(n); visor.poner(id, m, c).catch(() => {}); vestir(!quieto); t = 0; };

    const ABRE = 1.2, CIERRA = 9.4, PASA = 11.2; // segundos: cuándo separa, cuándo arma y cuándo cambia
    const paso = (ahora) => {
      cuadro = requestAnimationFrame(paso); const real = (ahora - ant) / 1000, d = Math.min(.05, real); ant = ahora; if (document.hidden || !aLaVista || !visor.t) return; vigilar(real);
      let x = 0, salto = 0; tf += d;
      if (fase === "quieto") {
        if (auto && !arrastre) { t += d; const q = t > ABRE && t < CIERRA; if (q !== abrir) { abrir = q; rotulos(); } if (t > PASA) ir(i + 1); vuelta += d; }
        salto = quieto ? 0 : Math.sin(vuelta * 1.9) * .06 * (1 - k);
      } else if (fase === "arma") { if (k <= .001) { if (quieto) { if (listoSig) { cambiar(); pasar("quieto"); } } else pasar("sale"); } }
      else if (fase === "sale") { const q = Math.min(1, tf / .42); x = -17 * q * q * q; giro = x0 - q * q * .7; if (q >= 1) { x = -30; if (listoSig) { tintar(sig); pasar("tinte"); } } }
      else if (fase === "tinte") { x = -30; if (tf > .2) { cambiar(); pasar("entra"); } }
      else if (fase === "entra") { const q = 1 - Math.min(1, tf / .85), e = q * q * q; x = 17 * e; giro = -.42 + e * 1.7; salto = Math.sin(Math.min(1, tf / .85) * Math.PI) * .7; if (q <= 0) { pasar("quieto"); vuelta = 0; preparar(i + 1); } }
      k = quieto ? (abrir ? 1 : 0) : Math.min(1, Math.max(0, k + (abrir ? d / 1.7 : -d / (fase === "arma" ? .6 : 1.2))));
      if (auto && !arrastre && fase === "quieto") giro += (-.42 + Math.sin(t * .42) * .3 - giro) * Math.min(1, d * 5);
      visor.giro = giro; visor.abierto = k; visor.x = x; visor.salto = salto; visor.dibujar(); nombrar(d);
    };
    const alBajar = (e) => { if (fase === "quieto") arrastre = { x: e.clientX, g: giro }; }, alMover = (e) => { if (!arrastre) return; giro = arrastre.g + (e.clientX - arrastre.x) * .009; if (Math.abs(e.clientX - arrastre.x) > 6) { visor.lienzo.setPointerCapture(e.pointerId); if (auto) { auto = false; rotulos(); } } }, alSoltar = () => { arrastre = null; };
    $(".separar").onclick = () => { if (fase !== "quieto") return; auto = false; abrir = !abrir; rotulos(); };
    $(".pausa").onclick = () => { auto = !auto; t = abrir ? ABRE + .1 : 0; rotulos(); };
    $(".puntos").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b && +b.dataset.k !== i) ir(+b.dataset.k); };
    const mira = new IntersectionObserver((l) => { aLaVista = l.at(-1).isIntersecting; }); mira.observe(raiz); // fuera de la vista no se dibuja
    addEventListener("resize", ajustar); vestir(false); rotulos();
    pedirVisor().then(async (v) => {
      if (!vivo) return; const n = i; v.soltar(); await v.poner(...modelo(n)); if (!vivo) return;
      visor = v; vigilar = cuidarFluidez(v); v.lienzo.setAttribute("aria-label", "Modelo 3D. Arrastra para girarlo."); pista.prepend(v.lienzo); v.lienzo.onpointerdown = alBajar; v.lienzo.onpointermove = alMover; v.lienzo.onpointerup = v.lienzo.onpointercancel = alSoltar;
      ajustar(); v.giro = giro; v.dibujar(); raiz.classList.add("con3d"); $(".separar").disabled = false; ant = performance.now(); cuadro = requestAnimationFrame(paso); if (n !== i) { const m = i; i = n; ir(m); }
      for (let q = 1; q < total && vivo; q++) { await new Promise((ok) => setTimeout(ok, q < 2 ? 300 : 1500)); if (vivo) await preparar(i + q); } // el resto se va cargando de a uno
    }).catch((e) => { console.error("3D:", e); if (!vivo) return; raiz.classList.add("sin3d"); $(".separar").hidden = true; reloj = setInterval(() => auto && ir(i + 1), 4200); }); // sin 3D: pasan las imágenes
    return () => { vivo = false; cancelAnimationFrame(cuadro); clearInterval(reloj); mira.disconnect(); removeEventListener("resize", ajustar); if (visor) { visor.lienzo.remove(); visor.soltar(); } };
  },
};

// Visor de la página de cada tenis: gira con el dedo y se separa con una barra
window.VisorFicha = (caja, p, color) => {
  let vivo = true, v = null, c = color, k = 0, meta = 0, giro = -.42, arr = null, cuadro = 0;
  caja.innerHTML = `<div class="ficha-3d"><div class="afiche">${dibujar(p, c)}</div></div>
    <label class="barra-capas" for="capas" hidden>Separar capas<input type="range" id="capas" min="0" max="100" value="0"></label>`;
  const marco = caja.querySelector(".ficha-3d"), barra = caja.querySelector(".barra-capas");
  const pinta = () => { cuadro = 0; if (!vivo || !v?.t) return; k += (meta - k) * .18; if (Math.abs(meta - k) < .002) k = meta; v.abierto = k; v.giro = giro; v.dibujar(); if (k !== meta) pide(); }, pide = () => { cuadro ||= requestAnimationFrame(pinta); };
  const medir = () => { if (v) { v.medir(marco.clientWidth, marco.clientHeight); pide(); } };
  const poner = async () => { const q = c; if (!v) return; const t = await v.poner(p.id + "-" + p.colores.indexOf(q), p.id, q.m); if (vivo && t) { marco.classList.add("con3d"); pide(); } };
  caja.querySelector("input").oninput = (e) => { meta = e.target.value / 100; pide(); };
  addEventListener("resize", medir);
  pedirVisor().then(async (V) => { if (!vivo) return; v = V; const l = v.lienzo; v.soltar(); l.setAttribute("aria-label", `Modelo 3D de ${p.nombre}. Arrastra para girarlo.`); marco.append(l);
    l.onpointerdown = (e) => { arr = { x: e.clientX, g: giro }; l.setPointerCapture(e.pointerId); }; l.onpointermove = (e) => { if (arr) { giro = arr.g + (e.clientX - arr.x) * .009; pide(); } }; l.onpointerup = l.onpointercancel = () => { arr = null; };
    medir(); await poner(); if (vivo) barra.hidden = false; }).catch(() => {});
  return { color(n) { c = n; caja.querySelector(".afiche").innerHTML = dibujar(p, c); marco.classList.remove("con3d"); poner().catch(() => {}); }, cerrar() { vivo = false; cancelAnimationFrame(cuadro); removeEventListener("resize", medir); if (v) { v.lienzo.remove(); v.soltar(); } } };
};
