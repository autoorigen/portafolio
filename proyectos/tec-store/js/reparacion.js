(function () {
  // Precios de referencia por familia: [13-14, 15-16, 17-18]  — EDITA con tus valores reales
  const SERVICES = [
    { k: "screen", g: "screen", n: "Cambio de pantalla", d: "Pantalla quebrada, manchas, líneas o táctil que no responde. Calibramos True Tone y conservamos la calidad de color.", t: "1 – 2 h", w: "90 días", p: [450000, 750000, 1150000] },
    { k: "battery", g: "battery", n: "Cambio de batería", d: "Batería por debajo del 80 %, se apaga sola, se infla o se calienta. Batería nueva con ciclos en cero.", t: "1 h", w: "6 meses", p: [220000, 290000, 380000] },
    { k: "back", g: "back", n: "Cambio de tapa trasera", d: "Vidrio trasero quebrado. Retiro con láser y tapa nueva del mismo color, sin cambiar el marco.", t: "1 día", w: "90 días", p: [260000, 340000, 450000] },
    { k: "camera", g: "board", n: "Cámara trasera", d: "Fotos borrosas, vibración en la cámara, manchas o pantalla negra al abrir la cámara.", t: "2 – 3 h", w: "90 días", p: [320000, 480000, 650000] },
    { k: "lens", g: "back", n: "Lente de cámara", d: "Vidrio del lente quebrado. Cambiamos solo el lente cuando el sensor está bien.", t: "1 h", w: "90 días", p: [90000, 110000, 140000] },
    { k: "faceid", g: "board", n: "Face ID", d: "Face ID no disponible. Diagnóstico de módulo y proyector de puntos.", t: "2 – 4 días", w: "90 días", p: [350000, 420000, 520000] },
    { k: "port", g: "board", n: "Puerto de carga", d: "No carga, carga intermitente o el cable queda flojo. Limpieza o cambio del flex.", t: "2 h", w: "90 días", p: [180000, 220000, 280000] },
    { k: "audio", g: "board", n: "Micrófono y altavoz", d: "No te escuchan en llamadas, sonido distorsionado o muy bajo.", t: "2 h", w: "90 días", p: [160000, 200000, 250000] },
    { k: "water", g: "board", n: "Daño por líquido", d: "Limpieza ultrasónica de la placa y diagnóstico de componentes afectados.", t: "2 – 5 días", w: "Según daño", p: [150000, 180000, 220000] },
    { k: "software", g: "screen", n: "Software y datos", d: "Actualizaciones, equipo bloqueado en el logo, respaldo y migración de datos.", t: "1 – 3 h", w: "30 días", p: [80000, 80000, 100000] },
  ];
  const fam = (m) => (m.gen <= 14 ? 0 : m.gen <= 16 ? 1 : 2);

  // ---------- vista explotada ----------
  const ex = document.getElementById("exploded");
  ex.style.perspective = "1400px"; ex.style.transformStyle = "preserve-3d";
  setTimeout(() => ex.classList.add("open"), 700);
  ex.addEventListener("click", (e) => {
    const l = e.target.closest(".layer"); if (!l) return;
    ex.classList.add("open");
    const first = SERVICES.find((s) => s.g === l.dataset.g);
    select(first.k);
    document.getElementById("servicios").scrollIntoView({ behavior: "smooth" });
  });

  // ---------- servicios ----------
  const btns = document.getElementById("partBtns"), info = document.getElementById("serviceInfo");
  btns.innerHTML = SERVICES.map((s) => `<button class="chip" data-k="${s.k}">${s.n}</button>`).join("");
  btns.onclick = (e) => { const b = e.target.closest(".chip"); if (b) select(b.dataset.k); };
  function select(k) {
    const s = SERVICES.find((x) => x.k === k);
    btns.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.k === k));
    ex.querySelectorAll(".layer").forEach((l) => l.classList.toggle("active", l.dataset.g === s.g));
    info.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "cubic-bezier(.2,.8,.2,1)" });
    info.innerHTML = `<h3 class="title-md">${s.n}</h3><p>${s.d}</p>
      <div class="kpis"><div><span>Desde</span><b class="iri-text">${fmt(s.p[0])}</b></div><div><span>Tiempo</span><b>${s.t}</b></div><div><span>Garantía</span><b>${s.w}</b></div></div>
      <div class="flex"><a class="btn primary sm" href="#cotizar" data-q="${s.k}">Cotizar para mi modelo</a><a class="btn sm" target="_blank" rel="noopener" href="${waLink(`Hola, necesito: ${s.n}`)}">Preguntar por WhatsApp</a></div>`;
    info.querySelector("[data-q]").onclick = () => { qService.value = s.k; quote(); };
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
    el.textContent = fmt(p); el.animate([{ transform: "scale(1.12)" }, { transform: "none" }], { duration: 400 });
    document.getElementById("qTime").textContent = s.t;
  }
  qModel.onchange = quote; qService.onchange = quote; quote();

  // ---------- agenda ----------
  document.getElementById("bookForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const m = modelById(qModel.value), s = SERVICES.find((x) => x.k === qService.value);
    const msg = `Hola, soy ${f.get("name")}. Quiero agendar servicio técnico.\n• Equipo: ${m.name}\n• Servicio: ${s.n}\n• Problema: ${f.get("issue")}\n• Fecha: ${f.get("date") || "por definir"}\n• Modalidad: ${f.get("mode")}`;
    window.open(waLink(msg), "_blank");
  });

  // ---------- FAQ ----------
  const FAQ = [
    ["¿Pierdo mis datos al reparar?", "En la mayoría de reparaciones (pantalla, batería, tapa) no. Igual te recomendamos hacer copia en iCloud antes de traerlo."],
    ["¿Qué tipo de repuestos usan?", "Trabajamos con repuestos originales y alternativos de alta calidad. Te explicamos la diferencia de precio y calidad antes de reparar."],
    ["¿Mi iPhone mostrará “pieza desconocida”?", "En algunos modelos recientes iOS muestra un aviso al cambiar pantalla o batería. Te lo explicamos antes; no afecta el funcionamiento."],
    ["¿Cuánto cuesta el diagnóstico?", "Es gratis si haces la reparación con nosotros."],
    ["¿Qué cubre la garantía?", "Defectos del repuesto y de la mano de obra. No cubre golpes, humedad o manipulación por terceros después de la reparación."],
  ];
  document.getElementById("faq").innerHTML = FAQ.map(([q, a]) => `<details class="glass reveal"><summary>${q}</summary><p>${a}</p></details>`).join("");
  observeReveal();
})();
