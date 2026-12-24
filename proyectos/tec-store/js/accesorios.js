(function () {
  // ---------- contenido de las pantallas de demo ----------
  const ui = `<div class="flex" style="justify-content:space-between;font-weight:700;font-size:10px"><span>9:41</span><span>●●● 5G</span></div>
    <div class="clock">9:41</div><div style="text-align:center;opacity:.85">sábado 19 de diciembre</div>
    <div style="margin-top:18px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.28);backdrop-filter:blur(6px)"><b>Banco</b><br>Tu código de acceso es <b>482 913</b></div>
    <div class="apps">${"<i></i>".repeat(8)}</div>`;
  document.querySelectorAll(".gd-screen .ui").forEach((el) => (el.innerHTML = ui));

  // ---------- luz que sigue el cursor sobre los vidrios ----------
  const demo = document.getElementById("glassDemo");
  const phones = [...demo.querySelectorAll(".gd-phone")];
  let userLight = false, t0 = performance.now();
  demo.addEventListener("pointermove", (e) => {
    userLight = true;
    phones.forEach((p) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty("--lx", ((e.clientX - r.left) / r.width) * 100 + "%");
      p.style.setProperty("--ly", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  });
  demo.addEventListener("pointerleave", () => (userLight = false));

  // mini antiespía que oscila sola
  const mini = document.getElementById("miniPriv");
  mini.insertAdjacentHTML("beforeend", `<div class="shade" style="position:absolute;inset:8px;border-radius:27px;background:#050608;opacity:0"></div>`);
  const miniShade = mini.querySelector(".shade");
  mini.parentElement.style.perspective = "700px";

  function loop(now) {
    const t = (now - t0) / 1000;
    if (!userLight) phones.forEach((p, i) => { p.style.setProperty("--lx", 50 + Math.sin(t * .9 + i) * 40 + "%"); p.style.setProperty("--ly", 40 + Math.cos(t * .7 + i) * 30 + "%"); });
    const a = Math.sin(t * .8) * 50;
    mini.style.transform = `rotateY(${a}deg)`;
    miniShade.style.opacity = Math.max(0, Math.min(1, (Math.abs(a) - 18) / 16));
    if (auto) setAngle(Math.sin(t * .7) * 58);
    requestAnimationFrame(loop);
  }

  // ---------- demo grande antiespía ----------
  const ang = document.getElementById("ang"), angVal = document.getElementById("angVal");
  const pp = document.getElementById("privPhone"), shade = document.getElementById("shade"), louv = document.getElementById("louvers");
  const tog = document.getElementById("privToggle"), autoBtn = document.getElementById("autoBtn");
  const eyeL = document.getElementById("eyeL"), eyeR = document.getElementById("eyeR"), eyeC = document.getElementById("eyeC");
  let privacy = true, auto = true;

  function setAngle(a) {
    a = Math.round(a);
    ang.value = a; angVal.textContent = a + "°";
    pp.style.transform = `rotateY(${a}deg)`;
    const abs = Math.abs(a);
    const dark = privacy ? Math.max(0, Math.min(1, (abs - 18) / 16)) : 0;
    shade.style.opacity = dark;
    louv.style.opacity = privacy ? Math.min(1, abs / 30) * .7 * (1 - dark) : 0;
    const sees = dark < .5;
    const set = (el, active, who) => { el.classList.toggle("on", active); el.lastChild.textContent = active ? `${who}: ${sees ? "ve la pantalla" : "no ve nada"}` : who; el.style.color = active ? (sees ? (who === "Tú" ? "var(--violet)" : "var(--bad)") : "var(--ok)") : ""; };
    set(eyeL, a < -22, "Vecino izq.");
    set(eyeR, a > 22, "Vecino der.");
    set(eyeC, abs <= 22, "Tú");
  }
  ang.addEventListener("input", () => { auto = false; autoBtn.textContent = "▶ Animación automática"; setAngle(+ang.value); });
  tog.onclick = () => { privacy = !privacy; tog.classList.toggle("on", privacy); setAngle(+ang.value); toast(privacy ? "Vidrio antiespía activado" : "Vidrio normal: todos ven tu pantalla"); };
  autoBtn.onclick = () => { auto = !auto; autoBtn.textContent = auto ? "❚❚ Pausar" : "▶ Animación automática"; };
  autoBtn.textContent = "❚❚ Pausar";
  setAngle(0);
  requestAnimationFrame(loop);

  // ---------- fundas ----------
  const sel = document.getElementById("caseModel");
  sel.innerHTML = MODELS.slice().reverse().map((m) => `<option value="${m.id}">${m.name}</option>`).join("");
  const CASES = [
    { name: "Silicona MagSafe", style: "silicona", price: 69000, colors: ["#7b61ff", "#3d8bff", "#f3c1d5", "#2d2f33", "#c4cfb5"], desc: "Interior de microfibra, imanes MagSafe." },
    { name: "Transparente MagSafe", style: "transparente", price: 59000, colors: ["#dfe6ff"], desc: "No se pone amarilla, deja ver el color de tu iPhone." },
    { name: "Antigolpes militar", style: "antigolpes", price: 79000, colors: ["#2e3b55", "#2d2f33", "#6b7285", "#7b61ff"], desc: "Esquinas reforzadas con colchón de aire." },
    { name: "Cuero premium", style: "cuero", price: 119000, colors: ["#6b2235", "#7a4a2a", "#2d2f33", "#2e3b55"], desc: "Cuero sintético premium con borde metálico." },
  ];
  const casesEl = document.getElementById("cases");
  function drawCases() {
    const m = modelById(sel.value);
    casesEl.innerHTML = CASES.map((c, i) => `<div class="glass card hover tilt reveal in" data-i="${i}" style="text-align:center">
      <div class="case-art" style="height:220px;display:grid;place-items:center">${ART.caseArt(c.colors[0], c.style).replace("<svg", '<svg style="height:210px;width:auto"')}</div>
      <h3 style="font-size:18px;margin-top:12px">${c.name}</h3>
      <p class="small" style="margin-bottom:10px">${c.desc}<br><span class="muted">Para ${m.name}</span></p>
      <div class="swatches" style="justify-content:center;margin-bottom:14px">${c.colors.map((h, j) => `<span class="sw ${j ? "" : "active"}" data-h="${h}" style="background:${h}"></span>`).join("")}</div>
      <div class="flex" style="justify-content:space-between"><b>${fmt(c.price)}</b><a class="btn sm primary buy" target="_blank" rel="noopener" href="${waLink(`Hola, quiero la funda ${c.name} para ${m.name}`)}">Pedir</a></div>
    </div>`).join("");
  }
  casesEl.addEventListener("click", (e) => {
    const sw = e.target.closest(".sw"); if (!sw) return;
    const card = sw.closest("[data-i]"), c = CASES[card.dataset.i];
    card.querySelectorAll(".sw").forEach((x) => x.classList.toggle("active", x === sw));
    const holder = card.querySelector(".case-art");
    holder.animate([{ transform: "scale(1)" }, { transform: "scale(.9) rotate(-4deg)" }, { transform: "scale(1)" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
    holder.innerHTML = ART.caseArt(sw.dataset.h, c.style).replace("<svg", '<svg style="height:210px;width:auto"');
  });
  sel.onchange = drawCases;
  drawCases();

  // ---------- otros ----------
  const others = [
    ["Cargador USB-C 20 W", "Carga rápida: 50 % en 30 min.", 59000, "⚡"],
    ["Cargador USB-C 35 W doble", "Dos puertos para iPhone y AirPods.", 99000, "🔌"],
    ["Cable USB-C trenzado 1 m", "Resistente, compatible iPhone 15 en adelante.", 39000, "🧵"],
    ["Cable USB-C a Lightning", "Para iPhone 13 y 14.", 39000, "🔗"],
    ["Cargador MagSafe", "Carga inalámbrica magnética.", 129000, "🧲"],
    ["Batería MagSafe 5000 mAh", "Se pega atrás y carga en movimiento.", 149000, "🔋"],
    ["Lente protector de cámara", "Anillos de zafiro/aluminio por lente.", 35000, "📷"],
    ["Soporte para carro MagSafe", "Rejilla de ventilación, giro 360°.", 69000, "🚗"],
  ];
  document.getElementById("others").innerHTML = others.map(([n, d, p, ic], i) => `<div class="glass card hover reveal" style="transition-delay:${(i % 4) * 60}ms">
    <div style="width:54px;height:54px;border-radius:16px;display:grid;place-items:center;font-size:26px;background:var(--iri-soft);border:1px solid #fff;margin-bottom:14px">${ic}</div>
    <h3 style="font-size:16px">${n}</h3><p class="small">${d}</p>
    <div class="flex" style="justify-content:space-between"><b>${fmt(p)}</b><a class="btn sm" target="_blank" rel="noopener" href="${waLink("Hola, quiero: " + n)}">Pedir</a></div></div>`).join("");
  observeReveal();
})();
