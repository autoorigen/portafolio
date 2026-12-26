(function () {
  // Precios de referencia por familia: [13-14, 15-16, 17-18]  — EDITA con tus valores reales
  // part: pieza del despiece (js/despiece3d.js) que se anima con cada servicio
  const SERVICES = [
    { k: "screen", part: "screen", n: "Cambio de pantalla", d: "Pantalla quebrada, manchas, líneas o táctil que no responde. Calibramos True Tone y conservamos la calidad de color.", t: "1 – 2 h", w: "90 días", p: [450000, 750000, 1150000] },
    { k: "battery", part: "battery", n: "Cambio de batería", d: "Batería por debajo del 80 %, se apaga sola, se infla o se calienta. Batería nueva con ciclos en cero.", t: "1 h", w: "6 meses", p: [220000, 290000, 380000] },
    { k: "back", part: "back", n: "Cambio de tapa trasera", d: "Vidrio trasero quebrado. Retiro con láser y tapa nueva del mismo color, sin cambiar el marco.", t: "1 día", w: "90 días", p: [260000, 340000, 450000] },
    { k: "camera", part: "camera", n: "Cámara trasera", d: "Fotos borrosas, vibración en la cámara, manchas o pantalla negra al abrir la cámara.", t: "2 – 3 h", w: "90 días", p: [320000, 480000, 650000] },
    { k: "lens", part: "camera", n: "Lente de cámara", d: "Vidrio del lente quebrado. Cambiamos solo el lente cuando el sensor está bien.", t: "1 h", w: "90 días", p: [90000, 110000, 140000] },
    { k: "faceid", part: "faceid", n: "Face ID", d: "Face ID no disponible. Diagnóstico de módulo y proyector de puntos.", t: "2 – 4 días", w: "90 días", p: [350000, 420000, 520000] },
    { k: "board", part: "board", n: "Tarjeta madre", d: "No enciende, se reinicia o se queda en el logo. Revisamos la placa con microscopio y te decimos si tiene arreglo.", t: "2 – 5 días", w: "90 días", p: [350000, 480000, 650000] },
    { k: "signal", part: "antenna", n: "Señal, Wi‑Fi y Bluetooth", d: "Sin servicio, “Buscando…”, Wi‑Fi débil o Bluetooth que se desconecta. Revisamos antenas, conectores y módulo de señal.", t: "1 – 3 días", w: "90 días", p: [180000, 240000, 320000] },
    { k: "port", part: "usbc", n: "Puerto de carga", d: "No carga, carga intermitente o el cable queda flojo. Limpieza o cambio del puerto.", t: "2 h", w: "90 días", p: [180000, 220000, 280000] },
    { k: "coil", part: "coil", n: "Carga inalámbrica", d: "No carga en la base, se calienta demasiado o el imán no sujeta.", t: "2 – 3 h", w: "90 días", p: [170000, 220000, 280000] },
    { k: "speaker", part: "speaker", n: "Altavoz y auricular", d: "Sonido distorsionado, muy bajo o que no sale, en llamadas o en videos.", t: "2 h", w: "90 días", p: [160000, 200000, 250000] },
    { k: "mic", part: "mic", n: "Micrófonos", d: "No te escuchan en llamadas, notas de voz sin sonido o videos con ruido.", t: "2 h", w: "90 días", p: [160000, 200000, 250000] },
    { k: "haptic", part: "taptic", n: "Vibrador", d: "No vibra, vibra débil o suena como si tuviera algo suelto por dentro.", t: "1 – 2 h", w: "90 días", p: [140000, 170000, 210000] },
    { k: "buttons", part: "buttons", n: "Botones y chasis", d: "Botones hundidos o que no responden, y marco golpeado o doblado.", t: "2 – 4 h", w: "90 días", p: [150000, 190000, 240000] },
    { k: "water", part: "seal", n: "Daño por líquido", d: "Limpieza ultrasónica de la placa y diagnóstico de componentes afectados.", t: "2 – 5 días", w: "Según daño", p: [150000, 180000, 220000] },
    { k: "software", part: "screen", n: "Software y datos", d: "Actualizaciones, equipo bloqueado en el logo, respaldo y migración de datos.", t: "1 – 3 h", w: "30 días", p: [80000, 80000, 100000] },
  ];
  // Módulo de cada pieza: rótulo corto, qué hace, fallas típicas y servicio que la repara
  const INFO = {
    screen: ["Pantalla", "Vidrio, panel OLED y lámina metálica: tres capas en una sola pieza.", ["Quebrada", "Líneas o manchas", "Táctil muerto"], "screen"],
    seal: ["Sello", "Adhesivo que rodea la pantalla y frena el agua y el polvo.", ["Entró líquido", "Pantalla levantada"], "water"],
    earpiece: ["Auricular", "Parlante superior: lo que oyes en las llamadas y el segundo canal del estéreo.", ["Llamadas bajitas", "Sonido opaco"], "speaker"],
    faceid: ["Face ID", "Proyecta puntos infrarrojos sobre tu cara y los lee con su cámara. Aquí va también la cámara frontal.", ["Face ID no disponible", "Selfies borrosas"], "faceid"],
    battery: ["Batería", "Guarda la energía. En el 17 Pro va atornillada en una bandeja metálica.", ["Dura poco", "Se apaga sola", "Inflada"], "battery"],
    thermal: ["Enfriamiento", "Cámara de vapor: saca el calor del procesador y lo reparte por el chasis.", ["Se calienta", "Se pone lento"], "board"],
    board: ["Tarjeta madre", "Dos placas apiladas: arriba procesador, memoria y carga; abajo módem, Wi‑Fi y Bluetooth.", ["No enciende", "Se reinicia", "Se queda en el logo"], "board"],
    camera: ["Cámaras", "Principal, ultra gran angular y teleobjetivo, con lentes que se mueven para enfocar.", ["Fotos borrosas", "Vibra", "Pantalla negra"], "camera"],
    lidar: ["Flash y LiDAR", "La luz de las fotos y el sensor que mide distancias para enfocar de noche.", ["Linterna no prende", "No enfoca de noche"], "camera"],
    taptic: ["Vibrador", "Un imán que va y viene entre dos bobinas: es el toque que sientes al escribir.", ["No vibra", "Suena suelto"], "haptic"],
    speaker: ["Altavoz", "Parlante inferior: música, videos, timbre y altavoz de llamadas.", ["Distorsiona", "No suena"], "speaker"],
    usbc: ["Puerto USB‑C", "Carga y datos. Su cinta sube por el lado hasta la tarjeta madre.", ["No carga", "Cable flojo"], "port"],
    mic: ["Micrófono", "El principal, en el borde inferior. El iPhone tiene otros arriba y junto a las cámaras.", ["No te escuchan", "Audios con ruido"], "mic"],
    antenna: ["Antenas", "5G, Wi‑Fi, Bluetooth y GPS, repartidas arriba, abajo y en el costado.", ["Sin servicio", "Wi‑Fi débil", "GPS perdido"], "signal"],
    sim: ["SIM", "Lector y bandeja de la SIM física. Algunas versiones usan solo eSIM.", ["No lee la SIM", "Bandeja doblada"], "signal"],
    buttons: ["Botones", "Volumen, acción, encendido y control de cámara, cada uno con su sensor.", ["Hundidos", "No responden"], "buttons"],
    frame: ["Chasis", "Cuerpo de aluminio de una sola pieza que sostiene todo lo demás.", ["Doblado", "Golpes en esquinas"], "buttons"],
    coil: ["Inalámbrica", "Bobina de cobre con un aro de imanes que centra el cargador.", ["No carga en base", "Imán débil"], "coil"],
    back: ["Tapa", "Vidrio trasero sobre la bobina de carga.", ["Quebrada", "Despegada"], "back"],
  };
  const fam = (m) => (m.gen <= 14 ? 0 : m.gen <= 16 ? 1 : 2);

  // ---------- despiece 3D ----------
  const $ = (id) => document.getElementById(id), service = (k) => SERVICES.find((s) => s.k === k), P3 = window.DESPIECE;
  const go = (id) => $(id).scrollIntoView({ behavior: "smooth" });
  const stage = $("rxStage"), tags = $("rxTags"), lines = $("rxLines"), card = $("rxCard"), toggle = $("rxToggle"), IDS = P3.PARTS.map((p) => p.id);
  // abierto con doble clic (file://) el navegador no deja usar la imagen guardada como textura: se dibuja en el momento
  const p17 = modelById("17-pro"), photo = location.protocol === "file:" && IPHONE3D.supported() ? IPHONE3D.still(p17, { color: 2, view: "front", h: 984 }).toDataURL("image/webp", .9) : phoneParts(p17).image("front", 2).match(/href="([^"]+)"/)[1];
  tags.innerHTML = IDS.map((id) => `<button type="button" data-id="${id}">${INFO[id][0]}</button>`).join("");
  lines.innerHTML = IDS.map(() => "<path/><circle r='2.6'/>").join("");
  const tagEl = [...tags.children], pathEl = [...lines.querySelectorAll("path")], dotEl = [...lines.querySelectorAll("circle")];
  let view = null, order = null, orderAt = 0, built = true, tagW = [];

  // Reparte los rótulos en dos columnas, a la altura de su pieza y sin que se crucen
  function place(v) {
    const show = !v.sel && v.s.e > .93; stage.classList.toggle("tagged", show); if (!show) { order = null; return; }
    const w = stage.clientWidth, h = $("rxCanvas").clientHeight, a = IDS.map((id) => v.anchor(id));
    if (!order || Math.abs(orderAt - v.drag[0] - v.drag[1]) > .3) {
      orderAt = v.drag[0] + v.drag[1]; tagW = tagEl.map((e) => e.offsetWidth);
      const byX = IDS.map((_, i) => i).sort((i, j) => a[i].x - a[j].x), half = Math.floor(IDS.length / 2);
      order = [byX.slice(0, half), byX.slice(half)].map((l) => l.sort((i, j) => a[i].y - a[j].y));
    }
    order.forEach((l, side) => {
      const gap = Math.min(40, (h - 70) / l.length), y = l.map((i) => a[i].y);
      for (let k = 1; k < y.length; k++) y[k] = Math.max(y[k], y[k - 1] + gap);
      let max = h - 34; for (let k = y.length - 1; k >= 0; k--) { y[k] = Math.min(y[k], max); max = y[k] - gap; }
      let min = 20; for (let k = 0; k < y.length; k++) { y[k] = Math.max(y[k], min); min = y[k] + gap; }
      l.forEach((i, k) => {
        const x = side ? w - tagW[i] : 0, ex = side ? x - 3 : tagW[i] + 3; tagEl[i].style.transform = `translate(${x.toFixed(1)}px,${(y[k] - 15).toFixed(1)}px)`;
        const mx = ex + (side ? -1 : 1) * Math.min(14, Math.abs(a[i].x - ex) / 2);
        pathEl[i].setAttribute("d", `M${ex} ${y[k].toFixed(1)}H${mx.toFixed(1)}L${a[i].x.toFixed(1)} ${a[i].y.toFixed(1)}`); dotEl[i].setAttribute("cx", a[i].x.toFixed(1)); dotEl[i].setAttribute("cy", a[i].y.toFixed(1));
      });
    });
  }

  function pickPart(id) {
    if (id && !built) setBuilt(true);
    view?.select(id); stage.classList.toggle("picked", !!id); if (!id) return;
    const [, d, f, k] = INFO[id], s = service(k), p = P3.PARTS.find((x) => x.id === id);
    card.innerHTML = `<div class="rx-top"><h2>${p.name}</h2><button class="btn icon sm" data-act="close" aria-label="Ver todas las piezas">${ICON.close}</button></div>
      <p>${d}</p><div class="rx-fails">${f.map((x) => `<span>${x}</span>`).join("")}</div>
      <div class="rx-foot"><div><b>${s.n}</b><span>desde ${fmt(s.p[0])} · ${s.t}</span></div><a class="btn primary sm" href="#cotizar" data-act="quote">Cotizar</a>
      <div class="rx-nav"><button class="btn icon sm" data-act="prev" aria-label="Pieza anterior">${ICON.arrow}</button><button class="btn icon sm" data-act="next" aria-label="Pieza siguiente">${ICON.arrow}</button></div></div>`;
    card.dataset.id = id; if (k !== current) select(k);
  }
  card.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]"); if (!b) return; const id = card.dataset.id, act = b.dataset.act, n = IDS.length;
    if (act === "close") pickPart(null); else if (act === "quote") { qService.value = INFO[id][3]; quote(); } else pickPart(IDS[(IDS.indexOf(id) + (act === "next" ? 1 : n - 1)) % n]);
  });
  tags.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pickPart(b.dataset.id); });
  function setBuilt(open) { built = open; if (!open) pickPart(null); view?.open(open ? 1 : 0); toggle.textContent = open ? "Armar" : "Desarmar"; }
  toggle.onclick = () => setBuilt(!built);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && view?.sel) pickPart(null); });

  function flat() { stage.classList.add("flat"); } // sin WebGL: imagen fija del despiece y la misma ficha por pieza
  if (IPHONE3D.supported()) {
    try {
      view = P3.view($("rxCanvas"), { image: photo, lift: .3, onFrame: place, onPick: (id) => pickPart(id && id !== view.sel ? id : view.sel ? null : id), onLost: flat }); view.open(0);
      // arranca armado y se abre apenas el equipo entra en pantalla
      const seen = new IntersectionObserver(([x]) => { if (!x.isIntersecting) return; seen.disconnect(); setTimeout(() => built && view.open(1), 650); }, { threshold: .25 }); seen.observe(stage);
    } catch { flat(); }
  } else flat();

  // ---------- servicios ----------
  const btns = document.getElementById("partBtns"), info = document.getElementById("serviceInfo");
  btns.innerHTML = SERVICES.map((s) => `<button class="chip" data-k="${s.k}">${s.n}</button>`).join("");
  btns.onclick = (e) => { const b = e.target.closest(".chip"); if (b) select(b.dataset.k); };
  let current = null, mini = null;
  const holder = document.createElement("div"); holder.className = "mini"; const miniC = document.createElement("canvas"); holder.append(miniC);
  function select(k) {
    const s = service(k); current = k;
    btns.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.k === k));
    info.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "cubic-bezier(.2,.8,.2,1)" });
    info.innerHTML = `<div class="svc"><div><h3 class="title-md">${s.n}</h3><p>${s.d}</p></div></div>
      <div class="kpis"><div><span>Desde</span><b class="iri-text">${fmt(s.p[0])}</b></div><div><span>Tiempo</span><b>${s.t}</b></div><div><span>Garantía</span><b>${s.w}</b></div></div>
      <div class="flex"><a class="btn primary sm" href="#cotizar" data-q="${s.k}">Cotizar para mi modelo</a><a class="btn sm" target="_blank" rel="noopener" href="${waLink(`Hola, necesito: ${s.n}`)}">Preguntar por WhatsApp</a></div>`;
    info.querySelector("[data-q]").onclick = () => { qService.value = s.k; quote(); };
    // la pieza del servicio, sola y en movimiento
    if (view && !view.dead) { info.querySelector(".svc").append(holder); try { mini = mini || P3.view(miniC, { solo: true, image: photo }); mini.select(s.part); } catch { holder.remove(); } }
  }
  select("screen");

  // ---------- batería ----------
  const bat = document.getElementById("batAnim"), batBtn = document.getElementById("batBtn");
  let tmr;
  batBtn.onclick = () => {
    clearInterval(tmr);
    const full = !bat.classList.contains("full");
    bat.classList.toggle("full", full);
    let p = full ? 72 : 100; const end = full ? 100 : 72;
    tmr = setInterval(() => { p += full ? 1 : -1; bat.querySelector(".pct").textContent = p + "%"; if (p === end) clearInterval(tmr); }, 70);
    batBtn.textContent = full ? "Ver antes del cambio" : "Ver cambio de batería";
  };

  // ---------- cotizador ----------
  const qModel = document.getElementById("qModel"), qService = document.getElementById("qService");
  qModel.innerHTML = MODELS.slice().reverse().map((m) => `<option value="${m.id}">${m.name}</option>`).join("");
  qService.innerHTML = SERVICES.map((s) => `<option value="${s.k}">${s.n}</option>`).join("");
  function quote() {
    const m = modelById(qModel.value), s = SERVICES.find((x) => x.k === qService.value);
    let p = s.p[fam(m)];
    if (m.tier === "promax" || m.tier === "plus") p = Math.round((p * 1.12) / 10000) * 10000;
    const el = document.getElementById("qPrice");
    el.textContent = m.fold ? "Por cotizar" : fmt(p); // el plegable se cotiza aparte
    el.animate([{ transform: "scale(1.12)" }, { transform: "none" }], { duration: 400 });
    document.getElementById("qTime").textContent = s.t;
    $("bookSum").innerHTML = `Equipo: <b>${m.name}</b> · ${s.n}. <a href="#qModel">Cambiar</a>`;
  }
  qModel.onchange = quote; qService.onchange = quote; quote();

  // ---------- agenda: en tienda o con recogida a domicilio ----------
  const form = $("bookForm"), fields = $("pickFields"), same = $("bSame"), HOME = STORE.pickup;
  $("pickCost").textContent = HOME.cost;
  const pad = (n) => String(n).padStart(2, "0"), now = new Date(); $("bDate").min = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  $("bSlot").innerHTML = HOME.slots.map((s) => `<option>${s}</option>`).join("");
  const isPick = () => form.elements.mode.value === "pickup";
  function mode() {
    const p = isPick(); fields.hidden = fields.disabled = !p; $("bDate").required = p;
    $("bookTitle").textContent = p ? "Vamos por tu iPhone" : "Te esperamos en la tienda"; $("bookBtn").textContent = p ? "Pedir recogida por WhatsApp" : "Agendar por WhatsApp";
  }
  $("mode").onchange = mode; same.onchange = () => { $("backWrap").hidden = $("bBack").disabled = same.checked; }; mode();
  $("pickBtn").onclick = () => { form.elements.mode.value = "pickup"; mode(); form.scrollIntoView({ behavior: "smooth", block: "start" }); };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(form), m = modelById(qModel.value), s = service(qService.value), day = f.get("date") ? f.get("date").split("-").reverse().join("/") : "por definir";
    const msg = [`Hola, soy ${f.get("name")}. Quiero ${isPick() ? "que recojan mi iPhone a domicilio" : "agendar servicio técnico en la tienda"}.`, `• Equipo: ${m.name}`, `• Servicio: ${s.n}`, `• Problema: ${f.get("issue")}`,
      ...(isPick() ? [`• ¿Enciende?: ${f.get("on")}`, `• Recoger en: ${f.get("address")}, ${f.get("zone")}`, `• Entregar en: ${same.checked ? "la misma dirección" : f.get("back")}`, `• Celular de contacto: ${f.get("phone")}`] : []),
      `• Fecha: ${day}, ${f.get("slot")}`].join("\n");
    const a = document.createElement("a"); a.href = waLink(msg); a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove();
  });

  // ---------- recorrido animado: de tu casa al laboratorio y de vuelta ----------
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, ROAD = "M92 150 C170 150 170 74 260 74 S 350 150 428 150";
  const phone = (x, y, ok) => `<g transform="translate(${x} ${y})"><rect x="-11" y="-20" width="22" height="40" rx="5" fill="#1b2033"/><rect x="-9" y="-18" width="18" height="36" rx="3.5" fill="${ok ? "url(#rg)" : "#59607a"}"/>${ok ? '<path d="m-4.5 0 3.3 3.6L5-4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' : '<path d="m2-18-5 11 6 5-8 8 5 12M-3-7l-6 3M3-2l6 2" fill="none" stroke="#fff" stroke-width="1.3"/>'}</g>`;
  const moto = (ok, dir) => `<g transform="scale(${dir} 1) translate(0 -17)"><rect x="-27" y="-27" width="26" height="24" rx="5" fill="#6d58ff"/><circle cx="-14" cy="-15" r="6" fill="${ok ? "#1fb57a" : "#ec4d5c"}"/><path d="M-24 0h26l9-13h9" fill="none" stroke="#1b2033" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="m16-13 7 20" stroke="#1b2033" stroke-width="4" stroke-linecap="round"/><path d="M-1-6c0-13 3-20 9-20s6 6 4 11l-3 9" fill="#3d8bff"/><path d="m9-22 9 8" stroke="#3d8bff" stroke-width="4.5" stroke-linecap="round"/><circle cx="9" cy="-33" r="7" fill="#1b2033"/><path d="M9-35h7v4H9z" fill="#7fe6ff"/><circle cx="-17" cy="8" r="8" fill="#1b2033"/><circle cx="-17" cy="8" r="3" fill="#d5dae3"/><circle cx="23" cy="8" r="8" fill="#1b2033"/><circle cx="23" cy="8" r="3" fill="#d5dae3"/></g>`;
  const T = 'dur="9s" repeatCount="indefinite"', run = (ok) => `<g opacity="${ok ? 0 : 1}">${moto(ok, ok ? -1 : 1)}<animateMotion ${T} path="${ROAD}" calcMode="spline" keyPoints="${ok ? "1;1;0;0" : "0;1;1;1"}" keyTimes="${ok ? "0;.52;.94;1" : "0;.42;.5;1"}" keySplines=".4 0 .4 1;.4 0 .4 1;.4 0 .4 1"/><animate attributeName="opacity" ${T} calcMode="discrete" values="${ok ? "0;1;1" : "1;0;0"}" keyTimes="0;.5;1"/></g>`;
  $("route").innerHTML = `<svg viewBox="0 0 520 210"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f7bff"/><stop offset="1" stop-color="#5fb4ff"/></linearGradient></defs>
    <path d="${ROAD}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/><path d="${ROAD}" fill="none" stroke="url(#rg)" stroke-width="2.5" stroke-dasharray="7 9" stroke-linecap="round"/>
    <g transform="translate(52 128)"><path d="M-38 2 0-32 38 2v44a6 6 0 0 1-6 6h-64a6 6 0 0 1-6-6z" fill="#fff"/><path d="M-45 6 0-35 45 6" fill="none" stroke="url(#rg)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>
    <g transform="translate(468 128)"><rect x="-42" y="-30" width="84" height="82" rx="9" fill="#fff"/><rect x="-42" y="-30" width="84" height="17" rx="8" fill="url(#rg)"/><g transform="translate(20 24) rotate(45)"><rect x="-2.6" y="-5" width="5.2" height="24" rx="2.6" fill="#3a3f4f"/><path d="M-7-15v7l7 5 7-5v-7l-4 4h-6z" fill="#3a3f4f"/></g></g>
    ${still ? phone(52, 154, true) + phone(452, 146, false) : `<g>${phone(52, 154, false)}<animate attributeName="opacity" ${T} calcMode="discrete" values="1;0;0" keyTimes="0;.08;1"/></g><g opacity="0">${phone(52, 154, true)}<animate attributeName="opacity" ${T} calcMode="discrete" values="0;1;1" keyTimes="0;.93;1"/></g><g opacity="0">${phone(452, 146, true)}<animate attributeName="opacity" ${T} calcMode="discrete" values="0;1;0" keyTimes="0;.42;.54"/></g>${run(false)}${run(true)}`}</svg>`;

  // ---------- FAQ ----------
  const FAQ = [
    ["¿Cómo funciona la recogida a domicilio?", `Nos dejas la dirección y la fecha, pasamos por el iPhone, te enviamos el diagnóstico con el precio y, si lo apruebas, lo reparamos y te lo llevamos. ${STORE.pickup.cost}`],
    ["¿Pierdo mis datos al reparar?", "En la mayoría de reparaciones (pantalla, batería, tapa) no. Igual te recomendamos hacer copia en iCloud antes de traerlo."],
    ["¿Qué tipo de repuestos usan?", "Trabajamos con repuestos originales y alternativos de alta calidad. Te explicamos la diferencia de precio y calidad antes de reparar."],
    ["¿Mi iPhone mostrará “pieza desconocida”?", "En algunos modelos recientes iOS muestra un aviso al cambiar pantalla o batería. Te lo explicamos antes; no afecta el funcionamiento."],
    ["¿Cuánto cuesta el diagnóstico?", "Es gratis si haces la reparación con nosotros."],
    ["¿Qué cubre la garantía?", "Defectos del repuesto y de la mano de obra. No cubre golpes, humedad o manipulación por terceros después de la reparación."],
  ];
  document.getElementById("faq").innerHTML = FAQ.map(([q, a]) => `<details class="glass reveal"><summary>${q}</summary><p>${a}</p></details>`).join("");
  observeReveal();
})();
