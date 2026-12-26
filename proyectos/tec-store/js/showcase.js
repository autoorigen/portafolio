// Vitrina animada: recorre los modelos del 13 al 18 Pro Max
window.initShowcase = function (root, opts = {}) {
  const seq = opts.models || MODELS;
  const gens = [...new Set(seq.map((m) => m.gen))];
  const DUR = opts.duration || 3600, HOLD = 14000; // HOLD: pausa del recorrido cuando el cliente elige o gira un equipo
  // "iPhone 16 Pro Max" → "Pro Max"; el que no lleva apellido es el "Normal"
  const version = (m) => { const v = m.name.replace("iPhone", "").replace(String(m.gen), "").trim(); return v ? v[0].toUpperCase() + v.slice(1) : "Normal"; };
  root.innerHTML = `
    <div class="ver-pick" role="group" aria-label="Versión del iPhone"></div>
    <div class="color-pick" role="group" aria-label="Color"></div>
    <div class="showcase">
      <div class="halo"></div><div class="ring"></div><div class="ring r2"></div>
      <div class="phone-stage"><div class="phone-3d" id="p3d"><div class="face front"></div><div class="face back"></div></div></div>
      <div class="showcase-label glass"><b id="scName"></b><span id="scMeta"></span></div>
    </div>
    <div class="gen-timeline">${gens.map((g) => `<button class="chip" data-g="${g}">iPhone ${g}<span class="bar"></span></button>`).join("")}</div>`;
  const p3d = root.querySelector("#p3d"), front = p3d.querySelector(".front"), back = p3d.querySelector(".back");
  const nameEl = root.querySelector("#scName"), metaEl = root.querySelector("#scMeta");
  const stage = root.querySelector(".phone-stage");
  const verEl = root.querySelector(".ver-pick"), colEl = root.querySelector(".color-pick");
  let i = 0, timer, flipT, swapT, color = 0, held = false, shown = "";

  // Con WebGL la vitrina muestra el modelo 3D en vivo; si no, las dos caras como imágenes
  let v3 = null;
  if (IPHONE3D.supported()) {
    try {
      const canvas = document.createElement("canvas"); p3d.replaceChildren(canvas); stage.classList.add("live");
      v3 = IPHONE3D.view(canvas, { ease: 3, refH: 163.4, pad: 580 / 455, onDrag: () => hold(), onTap: () => { if (seq[i].fold) { const op = v3.t.fold < 1; v3.fold(op); v3.face(op ? "front" : "back", op ? -.2 : .42); } else { v3.t.yaw += Math.PI; v3.kick(); } hold(); },
        onLost: () => { v3 = null; stage.classList.remove("live"); p3d.replaceChildren(front, back); render(seq[i]); } });
    } catch (e) { console.warn("Vitrina 3D no disponible:", e.message); v3 = null; stage.classList.remove("live"); p3d.replaceChildren(front, back); }
  }
  // entra casi de espaldas, muestra las cámaras y termina mostrando la pantalla
  const enter = () => { Object.assign(v3.s, { yaw: Math.PI - 1.5, pitch: .22, z: 1, fold: 0 }); Object.assign(v3.t, { yaw: Math.PI + .42, pitch: .1, z: 1, fold: 0 }); v3.kick(); };
  const turn = () => { if (v3) { const f = seq[i].fold; v3.face("front", f ? -.2 : -.38); v3.t.pitch = .06; if (f) v3.fold(true); v3.kick(); } // el Duo termina abierto
     else p3d.style.transform = "rotateY(180deg)"; };

  const label = (m) => { nameEl.textContent = m.name; metaEl.textContent = `${m.year} · ${m.chip} · ${m.colors[color].name}`; };
  function render(m) {
    if (v3) { v3.set(m, color); enter(); }
    else {
      front.innerHTML = phoneHTML(m, { color, view: "back" }); // cara visible primero: la trasera (cámaras)
      back.innerHTML = phoneHTML(m, { color, view: m.fold ? "open" : "front" });
      stage.style.transform = `scale(${m.size})`;
    }
    label(m);
  }
  // Marca la generación (abajo) y la versión (arriba) apenas se elige, sin esperar la animación
  function mark(m) {
    const key = m.gen + (held ? "h" : ""), rest = seq.slice(i).filter((x) => x.gen === m.gen).length;
    root.querySelectorAll(".gen-timeline .chip").forEach((c) => {
      const on = +c.dataset.g === m.gen; c.classList.toggle("active", on); c.classList.toggle("held", on && held);
      if (on && key !== shown) { const bar = c.querySelector(".bar"); c.style.setProperty("--dur", (DUR * rest) / 1000 + "s"); bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
    });
    shown = key;
    if (+verEl.dataset.g !== m.gen) {
      verEl.dataset.g = m.gen;
      verEl.innerHTML = seq.filter((x) => x.gen === m.gen).map((x) => `<button type="button" data-id="${x.id}" aria-label="${x.name}">${version(x)}</button>`).join("");
    }
    verEl.querySelectorAll("button").forEach((b) => { const on = b.dataset.id === m.id; b.classList.toggle("active", on); b.setAttribute("aria-pressed", on); });
    if (colEl.dataset.m !== m.id) {
      colEl.dataset.m = m.id;
      colEl.innerHTML = m.colors.map((c, k) => `<button type="button" data-c="${k}" title="${c.name}" aria-label="${c.name}"><i style="background:${c.hex}"></i></button>`).join("");
    }
    colEl.querySelectorAll("button").forEach((b, k) => { b.classList.toggle("active", k === color); b.setAttribute("aria-pressed", k === color); });
  }
  function show(idx, animate = true) {
    clearTimeout(flipT); clearTimeout(swapT);
    const m = seq[idx]; color = Math.floor(Math.random() * m.colors.length); mark(m);
    if (!animate) { render(m); p3d.style.transform = "rotateY(0deg)"; return; }
    p3d.classList.add("phone-swap-out");
    swapT = setTimeout(() => {
      p3d.classList.remove("phone-swap-out");
      p3d.style.transition = "none"; p3d.style.transform = "rotateY(0deg)";
      render(m);
      void p3d.offsetWidth; p3d.style.transition = "";
      p3d.classList.add("phone-swap-in");
      setTimeout(() => p3d.classList.remove("phone-swap-in"), 800);
      flipT = setTimeout(turn, DUR * 0.42);
    }, 520);
  }
  function next() { i = (i + 1) % seq.length; show(i); }
  function play(wait = DUR) { clearTimeout(timer); timer = setTimeout(() => { held = false; next(); play(); }, wait); }
  function hold() { clearTimeout(flipT); held = true; mark(seq[i]); play(HOLD); }
  // Cambia el color sin cambiar de equipo y lo muestra por detrás, donde más se nota
  function paint(k) {
    const m = seq[i]; clearTimeout(flipT); color = k; hold();
    if (p3d.classList.contains("phone-swap-out")) return; // va a entrar otro equipo: saldrá ya con este color
    label(m);
    if (v3) { v3.set(m, color); v3.fold(false); v3.t.pitch = .1; v3.face("back", .42); v3.t.pitch = .1; }
    else { front.innerHTML = phoneHTML(m, { color, view: "back" }); back.innerHTML = phoneHTML(m, { color, view: m.fold ? "open" : "front" }); p3d.style.transform = "rotateY(0deg)"; }
  }
  function pick(idx) { if (idx < 0) return; i = idx; held = true; show(i); play(HOLD); }

  root.querySelectorAll(".gen-timeline .chip").forEach((c) => c.addEventListener("click", () => {
    const g = +c.dataset.g, normal = seq.findIndex((m) => m.gen === g && version(m) === "Normal");
    pick(normal >= 0 ? normal : seq.findIndex((m) => m.gen === g));
  }));
  colEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) paint(+b.dataset.c); });
  verEl.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(seq.findIndex((m) => m.id === b.dataset.id)); });
  stage.addEventListener("click", () => { if (v3) return; p3d.style.transform = p3d.style.transform.includes("180") ? "rotateY(0deg)" : "rotateY(180deg)"; hold(); });
  stage.style.cursor = "pointer";
  stage.title = "Arrastra o toca para girar";

  show(0, false);
  play();
  flipT = setTimeout(turn, DUR * 0.5);
  document.addEventListener("visibilitychange", () => (document.hidden ? clearTimeout(timer) : play(held ? HOLD : DUR)));
};
