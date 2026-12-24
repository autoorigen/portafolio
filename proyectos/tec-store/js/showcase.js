// Vitrina animada: recorre los modelos del 13 al 18 Pro Max
window.initShowcase = function (root, opts = {}) {
  const seq = opts.models || MODELS.filter((m) => m.tier !== "plus" || m.id === "17-air");
  const gens = [...new Set(seq.map((m) => m.gen))];
  const DUR = opts.duration || 3600;
  root.innerHTML = `
    <div class="showcase">
      <div class="halo"></div><div class="ring"></div><div class="ring r2"></div>
      <div class="phone-stage"><div class="phone-3d" id="p3d"><div class="face front"></div><div class="face back"></div></div></div>
      <div class="showcase-label glass"><b id="scName"></b><span id="scMeta"></span></div>
    </div>
    <div class="gen-timeline">${gens.map((g) => `<button class="chip" data-g="${g}">iPhone ${g}<span class="bar"></span></button>`).join("")}</div>`;
  const p3d = root.querySelector("#p3d"), front = p3d.querySelector(".front"), back = p3d.querySelector(".back");
  const nameEl = root.querySelector("#scName"), metaEl = root.querySelector("#scMeta");
  const stage = root.querySelector(".phone-stage");
  let i = 0, timer, flipT, color = 0;

  function render(m) {
    color = Math.floor(Math.random() * m.colors.length);
    front.innerHTML = phoneHTML(m, { color, view: "back" }); // cara visible primero: la trasera (cámaras)
    back.innerHTML = phoneHTML(m, { color, view: "front" });
    stage.style.transform = `scale(${m.size})`;
    nameEl.textContent = m.name;
    metaEl.textContent = `${m.year} · ${m.chip} · ${m.colors[color].name}`;
    root.querySelectorAll(".gen-timeline .chip").forEach((c) => {
      const on = +c.dataset.g === m.gen;
      if (on && !c.classList.contains("active")) { const bar = c.querySelector(".bar"); bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
      c.classList.toggle("active", on);
      const count = seq.filter((x) => x.gen === m.gen).length;
      c.style.setProperty("--dur", (DUR * count) / 1000 + "s");
    });
  }
  function show(idx, animate = true) {
    clearTimeout(flipT);
    const m = seq[idx];
    if (!animate) { render(m); p3d.style.transform = "rotateY(0deg)"; return; }
    p3d.classList.add("phone-swap-out");
    setTimeout(() => {
      p3d.classList.remove("phone-swap-out");
      p3d.style.transition = "none"; p3d.style.transform = "rotateY(0deg)";
      render(m);
      void p3d.offsetWidth; p3d.style.transition = "";
      p3d.classList.add("phone-swap-in");
      setTimeout(() => p3d.classList.remove("phone-swap-in"), 800);
      flipT = setTimeout(() => (p3d.style.transform = "rotateY(180deg)"), DUR * 0.5);
    }, 520);
  }
  function next() { i = (i + 1) % seq.length; show(i); }
  function play() { clearInterval(timer); timer = setInterval(next, DUR); }

  root.querySelectorAll(".gen-timeline .chip").forEach((c) => c.addEventListener("click", () => {
    i = seq.findIndex((m) => m.gen === +c.dataset.g); show(i); play();
  }));
  stage.addEventListener("click", () => { p3d.style.transform = p3d.style.transform.includes("180") ? "rotateY(0deg)" : "rotateY(180deg)"; play(); });
  stage.style.cursor = "pointer";
  stage.title = "Toca para girar";

  show(0, false);
  flipT = setTimeout(() => (p3d.style.transform = "rotateY(180deg)"), DUR * 0.5);
  play();
  document.addEventListener("visibilitychange", () => (document.hidden ? clearInterval(timer) : play()));
};
