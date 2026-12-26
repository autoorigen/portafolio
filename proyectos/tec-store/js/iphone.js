// =========================================================
// Catálogo de iPhone: nuevos / usados, filtros y ficha detallada
// =========================================================
(function () {
  initShowcase(document.getElementById("showcase"));

  const params = new URLSearchParams(location.search);
  const state = { mode: params.get("tipo") === "usados" ? "usados" : "nuevos", gen: 0, tier: "", sort: "new" };
  const grid = document.getElementById("grid");
  const TIER_ORDER = { base: 0, plus: 1, pro: 2, promax: 3, duo: 4 };

  // ---------- filtros ----------
  const gens = [...new Set(MODELS.map((m) => m.gen))];
  const genChips = document.getElementById("genChips");
  genChips.innerHTML = `<button class="chip active" data-g="0">Todos</button>` + gens.map((g) => `<button class="chip" data-g="${g}">${g}</button>`).join("");
  genChips.addEventListener("click", (e) => {
    const b = e.target.closest(".chip"); if (!b) return;
    genChips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === b));
    state.gen = +b.dataset.g; render();
  });
  document.getElementById("tier").onchange = (e) => { state.tier = e.target.value; render(); };
  document.getElementById("sort").onchange = (e) => { state.sort = e.target.value; render(); };

  const seg = document.getElementById("seg");
  if (state.mode === "usados") { seg.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.v === "usados")); }
  const segCtl = initSeg(seg, (v) => { state.mode = v; render(); });
  document.querySelectorAll("[data-go]").forEach((a) => a.addEventListener("click", () => {
    seg.querySelector(`[data-v="${a.dataset.go}"]`).click();
  }));

  // ---------- helpers ----------
  const statusOf = (u, key) => (u.checks && u.checks[key]) || ["ok", ""];
  const funcSummary = (u) => {
    const bad = Object.values(u.checks || {}).filter((c) => c[0] === "bad").length;
    const warn = Object.values(u.checks || {}).filter((c) => c[0] === "warn").length;
    if (bad) return `<span class="badge bad">Falla declarada</span>`;
    if (warn) return `<span class="badge warn">Detalle funcional</span>`;
    return `<span class="badge ok">100 % funcional</span>`;
  };
  const battClass = (b) => (b >= 85 ? "" : b >= 80 ? "mid" : "low");
  const art = (m, o) => phoneHTML(m, m.fold && !o.defects ? { ...o, view: "par" } : o).replace("<svg", '<svg class="ph"').replace("<img", '<img class="ph"');

  // ---------- listado ----------
  function items() {
    let list;
    if (state.mode === "nuevos") {
      list = MODELS.map((m) => ({ kind: "new", m, price: priceFor(m) }));
    } else {
      list = USED.map((u) => ({ kind: "used", u, m: modelById(u.model), price: u.price }));
    }
    list = list.filter((it) => (!state.gen || it.m.gen === state.gen) && (!state.tier || it.m.tier === state.tier));
    if (state.sort === "asc") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "desc") list.sort((a, b) => b.price - a.price);
    else list.sort((a, b) => b.m.gen - a.m.gen || TIER_ORDER[b.m.tier] - TIER_ORDER[a.m.tier]);
    return list;
  }

  function card(it, i) {
    const { m } = it;
    if (it.kind === "new") {
      return `<article class="glass p-card hover card" style="animation-delay:${i * 35}ms" data-new="${m.id}">
        <div class="p-art"><div class="p-top"><span class="badge new">Nuevo</span><span class="badge">${m.year}</span></div>${art(m, { color: 0 })}</div>
        <h3>${m.name}</h3>
        <div class="meta">${m.chip} · ${m.screen} · ${m.cams}</div>
        <div class="row">
          <div class="price"><span class="small muted" style="font-weight:500">Desde</span><br>${fmt(it.price)}</div>
          <div class="swatches">${m.colors.slice(0, 5).map((c, ci) => `<span class="sw" data-ci="${ci}" title="${c.name}" style="background:${c.hex}"></span>`).join("")}</div>
        </div>
      </article>`;
    }
    const u = it.u;
    return `<article class="glass p-card hover card" style="animation-delay:${i * 35}ms" data-used="${u.sku}">
      <div class="p-art"><div class="p-top"><span class="badge used">Usado</span><span class="grade" style="width:34px;height:34px;font-size:15px;border-radius:10px">${u.grade}</span></div>${art(m, { color: u.color, defects: u.defects })}</div>
      <h3>${m.name} · ${u.storage}</h3>
      <div class="meta">${m.colors[u.color].name} · ${u.defects.length ? u.defects.length + " detalle" + (u.defects.length > 1 ? "s" : "") + " físico" + (u.defects.length > 1 ? "s" : "") : "Sin detalles físicos"}</div>
      <div class="flex" style="margin-bottom:12px">${funcSummary(u)}
        <span class="battery ${battClass(u.battery)}" title="Salud de batería"><span class="cell" style="width:38px;height:18px;border-radius:5px;padding:2px"><span class="lvl" style="display:block;width:${u.battery}%"></span></span><b class="small">${u.battery}%</b></span>
      </div>
      <div class="row"><div class="price">${fmt(u.price)}<s>${fmt(priceFor(m))}</s></div><span class="btn sm icon">${ICON.arrow}</span></div>
    </article>`;
  }

  function render() {
    document.getElementById("usedLegend").classList.toggle("hidden", state.mode !== "usados");
    const list = items();
    grid.innerHTML = list.length ? list.map(card).join("") : `<div class="empty glass" style="grid-column:1/-1">No hay equipos con esos filtros por ahora. <a class="btn sm" style="margin-left:10px" target="_blank" href="${waLink("Hola, busco un iPhone que no aparece en la página")}">Pregúntanos</a></div>`;
    segCtl && segCtl.move();
  }

  // Cambiar color en la tarjeta con las muestras
  grid.addEventListener("mouseover", (e) => {
    const sw = e.target.closest(".sw"); if (!sw) return;
    const cardEl = sw.closest("[data-new]"); const m = modelById(cardEl.dataset.new);
    cardEl.querySelector(".p-art .ph").outerHTML = art(m, { color: +sw.dataset.ci });
  });
  grid.addEventListener("click", (e) => {
    const c = e.target.closest(".p-card"); if (!c) return;
    if (c.dataset.new) openNew(modelById(c.dataset.new)); else openUsed(USED.find((u) => u.sku === c.dataset.used));
  });

  // ---------- modal ----------
  const modal = document.getElementById("modal"), box = document.getElementById("modalBox");
  const openModal = (html) => { box.innerHTML = `<button class="btn icon sm modal-close" aria-label="Cerrar">${ICON.close}</button>` + html; modal.classList.add("open"); box.scrollTop = 0; document.body.style.overflow = "hidden"; };
  const closeModal = () => { modal.classList.remove("open"); document.body.style.overflow = ""; if (live) { const v = live; live = null; setTimeout(() => v.destroy(), 400); } };
  modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest(".modal-close")) closeModal(); });
  addEventListener("keydown", (e) => e.key === "Escape" && closeModal());

  function viewerHTML(m) {
    return `<div class="viewer">
      <div class="viewer-tools">
        <div class="seg ${m.fold ? "three" : ""}" id="viewSeg"><button data-v="back" class="active">Trasera</button><button data-v="front">Frontal</button>${m.fold ? `<button data-v="open">Abierto</button>` : ""}</div>
        <button class="btn sm icon" id="rotBtn" title="Girar">${ICON.rotate}</button>
      </div>
      <div class="viewer-phone" id="vPhone"></div>
      ${IPHONE3D.supported() ? `<div class="viewer-hint">Arrastra para girar</div>` : ""}
    </div>`;
  }

  // Visor 3D: se gira arrastrando; los puntos de cada detalle siguen al equipo
  let live = null;
  function mountViewer3D(m, getOpts, { hotspots = false } = {}) {
    const vp = box.querySelector("#vPhone"), vw = box.querySelector(".viewer"), canvas = document.createElement("canvas");
    vw.prepend(canvas); vw.classList.add("live"); vw.querySelectorAll(".hotspot").forEach((x) => x.remove());
    const vseg = box.querySelector("#viewSeg"), [w, h, d] = IPHONE3D.size(m), fit = IPHONE3D.fit(m), defects = (hotspots && getOpts().defects) || [];
    let zoomed = -1, pick = false;
    const spots = defects.map((q, i) => {
      vw.insertAdjacentHTML("beforeend", `<button class="hotspot ${q.sev === "minor" ? "minor" : ""} ${q.y > 280 ? "up" : ""}" data-i="${i}">${i + 1}<span class="tip"><b>${q.title}</b><br>${q.desc}</span></button>`);
      const p = phoneDefects.pos(m, q), s = q.view === "back" ? -1 : 1;
      return { el: vw.lastElementChild, p: [((p.x - 100) * fit / 402) * s, ((205 - p.y) * fit) / 402, (d / 2) * s], n: [0, 0, s] };
    });
    const v = live = IPHONE3D.view(canvas, {
      pad: vw.clientHeight / 445, shift: 24, ease: 6, // el equipo mide 445 px y el lienzo ocupa todo el panel
      onFrame: (e) => { e.o.pad = vw.clientHeight / 445; spots.forEach((s) => { const q = e.project(s.p, s.n); s.el.style.left = q.x * 100 + "%"; s.el.style.top = q.y * 100 + "%"; const W = vw.clientWidth, x = q.x * W; s.el.style.setProperty("--tip", Math.max(120, Math.min(W - 120, x)) - x + "px"); s.el.classList.toggle("away", q.facing < .15); }); },
      onDrag: (e) => { vw.classList.add("touched"); if (e.t.fold < 1) mark(e.facing()); },
      onTap: () => zoomed >= 0 && reset(),
      onLost: () => { if (live !== v) return; live = null; vw.classList.remove("live"); canvas.remove(); spots.forEach((s) => s.el.remove()); vp.innerHTML = phoneSVG(m, getOpts()); },
    });
    const mark = (f) => { const b = vseg.querySelector(`[data-v="${f}"]`); if (b.classList.contains("active")) return; pick = true; b.click(); pick = false; };
    const reset = () => { zoomed = -1; vw.classList.remove("zoomed"); Object.assign(v.t, { z: 1, cx: 0, cy: 0 }); spots.forEach((s) => s.el.classList.remove("show")); v.kick(); };
    const paint = () => { v.set(m, getOpts().color); if (defects.length) Promise.all(["back", "front"].map((f) => phoneDefects.layer(m, defects, f))).then(([b, f]) => live === v && v.setDefects(b, f)); };
    const ctl = initSeg(vseg, (f) => { if (pick) return; reset(); v.fold(f === "open"); if (f === "open") return v.face("front", -.16); v.face(f, defects.length ? 0 : f === "back" ? .32 : -.32); });
    box.querySelector("#rotBtn").onclick = () => vseg.querySelector(`[data-v="${v.t.fold > 1 ? "back" : v.facing() === "back" ? "front" : m.fold ? "open" : "back"}"]`).click();
    paint(); v.s.yaw = Math.PI - 1.1; v.face("back", defects.length ? 0 : .32);
    return {
      redraw: paint, ctl,
      focus: (i) => {
        if (zoomed === i) return reset();
        const q = defects[i], s = spots[i]; reset(); vw.classList.add("touched"); mark(q.view); v.face(q.view, q.view === "back" ? .12 : -.12); zoomed = i; vw.classList.add("zoomed");
        // centro de la cámara sobre la marca, ya girada hacia el cliente
        const lim = (a, b) => Math.max(-b, Math.min(b, a)); Object.assign(v.t, { z: 2.1, cx: lim(s.p[0] * s.n[2], w * .3), cy: lim(s.p[1], h * .36) });
        s.el.classList.add("show"); v.kick();
        if (innerWidth < 860) vw.scrollIntoView({ behavior: "smooth", block: "center" });
      },
    };
  }

  function mountViewer(m, getOpts, { hotspots = false } = {}) {
    if (live) { const v = live; live = null; v.destroy(); }
    if (IPHONE3D.supported()) { try { return mountViewer3D(m, getOpts, { hotspots }); } catch (e) { console.warn("Visor 3D no disponible:", e.message); live = null; box.querySelectorAll(".viewer > canvas, .viewer > .hotspot").forEach((x) => x.remove()); box.querySelector(".viewer").classList.remove("live"); box.querySelector(".viewer-hint")?.remove(); } }
    const vp = box.querySelector("#vPhone");
    let view = "back";
    const draw = (anim = true) => {
      const o = getOpts();
      vp.style.transform = ""; vp.dataset.zoom = "";
      if (anim) { vp.animate([{ transform: "rotateY(0)", opacity: 1 }, { transform: "rotateY(90deg) scale(.9)", opacity: .2 }], { duration: 220, easing: "ease-in" }).onfinish = () => { paint(o); vp.animate([{ transform: "rotateY(-90deg) scale(.9)", opacity: .2 }, { transform: "rotateY(0)", opacity: 1 }], { duration: 320, easing: "cubic-bezier(.2,.8,.2,1)" }); }; }
      else paint(o);
    };
    const paint = (o) => {
      vp.innerHTML = phoneSVG(m, { ...o, view });
      if (hotspots && o.defects) {
        o.defects.forEach((q, i) => {
          if (q.view !== view) return; const d = phoneDefects.pos(m, q);
          vp.insertAdjacentHTML("beforeend", `<button class="hotspot ${d.sev === "minor" ? "minor" : ""} ${d.x > 120 ? "left" : ""}" data-i="${i}" style="left:${(d.x / 200) * 100}%;top:${(d.y / 410) * 100}%">${i + 1}<span class="tip"><b>${d.title}</b><br>${d.desc}</span></button>`);
        });
      }
    };
    const vseg = box.querySelector("#viewSeg");
    const ctl = initSeg(vseg, (v) => { view = v; draw(); });
    box.querySelector("#rotBtn").onclick = () => vseg.querySelector(`[data-v="${view === "back" ? "front" : m.fold && view === "front" ? "open" : "back"}"]`).click();
    draw(false);
    return {
      redraw: () => draw(false),
      focus: (i) => {
        const d = phoneDefects.pos(m, getOpts().defects[i]);
        const go = () => {
          vp.style.transformOrigin = `${(d.x / 200) * 100}% ${(d.y / 410) * 100}%`;
          vp.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1)";
          const zoomed = vp.dataset.zoom === String(i);
          vp.style.transform = zoomed ? "" : "scale(1.9)"; vp.dataset.zoom = zoomed ? "" : i;
          const h = vp.querySelector(`.hotspot[data-i="${i}"]`); if (h) { vp.querySelectorAll(".hotspot").forEach((x) => x.classList.remove("show")); if (!zoomed) h.classList.add("show"); }
        };
        if (d.view !== view) { vseg.querySelector(`[data-v="${d.view}"]`).click(); setTimeout(go, 600); } else go();
        if (innerWidth < 860) box.querySelector(".viewer").scrollIntoView({ behavior: "smooth", block: "center" });
      },
      ctl,
    };
  }

  function openNew(m) {
    const st = storageFor(m);
    let color = 0, storage = st[0];
    openModal(`<div class="detail">
      ${viewerHTML(m)}
      <div>
        <span class="badge new">Nuevo · Sellado</span>
        <h2 style="margin-top:12px">${m.name}</h2>
        <p class="muted">${m.year} · ${m.chip} · Pantalla ${m.screen} · ${m.cams}</p>
        <div class="opt-group"><label>Color · <span id="cName">${m.colors[0].name}</span></label>
          <div class="swatches" id="cSw">${m.colors.map((c, i) => `<span class="sw lg ${i ? "" : "active"}" data-i="${i}" title="${c.name}" style="background:${c.hex}"></span>`).join("")}</div></div>
        <div class="opt-group"><label>Capacidad</label>
          <div class="chips" id="sChips">${st.map((s, i) => `<button class="chip ${i ? "" : "active"}" data-s="${s}">${s}</button>`).join("")}</div></div>
        <div class="glass card" style="padding:20px;margin:20px 0">
          <div class="flex" style="justify-content:space-between"><div><span class="small muted">Precio</span><div class="title-md" id="price"></div></div>
          <div class="flex small" style="color:var(--ok);font-weight:700"><span style="width:22px;color:var(--ok)">${ICON.shield}</span> Garantía ${STORE.warrantyNewMonths} meses</div></div>
        </div>
        <div class="flex"><a class="btn primary" id="buy" target="_blank" rel="noopener">${ICON.wa} Lo quiero</a>${m.fold ? "" : `<a class="btn" href="accesorios.html">Agregar forro y vidrio</a>`}</div>
        <p class="small muted" style="margin-top:16px">Precios de referencia; confirma disponibilidad por WhatsApp.</p>
      </div></div>`);
    const v = mountViewer(m, () => ({ color }));
    const upd = () => {
      const p = priceFor(m, storage);
      box.querySelector("#price").textContent = fmt(p);
      box.querySelector("#cName").textContent = m.colors[color].name;
      box.querySelector("#buy").href = waLink(`Hola, me interesa el ${m.name} NUEVO de ${storage} en color ${m.colors[color].name} (${fmt(p)}). ¿Está disponible?`);
    };
    box.querySelector("#cSw").onclick = (e) => { const s = e.target.closest(".sw"); if (!s) return; color = +s.dataset.i; box.querySelectorAll("#cSw .sw").forEach((x) => x.classList.toggle("active", x === s)); v.redraw(); upd(); };
    box.querySelector("#sChips").onclick = (e) => { const c = e.target.closest(".chip"); if (!c) return; storage = c.dataset.s; box.querySelectorAll("#sChips .chip").forEach((x) => x.classList.toggle("active", x === c)); upd(); };
    upd();
  }

  function openUsed(u) {
    const m = modelById(u.model);
    const checks = CHECKS.map(([k, label]) => { const [s, note] = statusOf(u, k); return { k, label, s, note }; });
    const okCount = checks.filter((c) => c.s === "ok").length;
    const newPrice = priceFor(m);
    openModal(`<div class="detail">
      <div>
        ${viewerHTML(m)}
        ${u.photos && u.photos.length ? `<div class="flex" style="margin-top:12px">${u.photos.map((p) => `<a href="${p}" target="_blank"><img src="${p}" style="width:76px;height:76px;object-fit:cover;border-radius:12px" alt="Foto real"></a>`).join("")}</div>` : `<p class="small muted" style="margin-top:12px;text-align:center">Toca los puntos o la lista para acercar cada detalle. Modelo 3D de referencia: las fotos reales del equipo se agregan en <code>photos</code>.</p>`}
      </div>
      <div>
        <div class="flex"><span class="badge used">Usado certificado</span><span class="badge">SKU ${u.sku}</span></div>
        <h2 style="margin-top:12px">${m.name}</h2>
        <p class="muted">${u.storage} · ${m.colors[u.color].name} · ${m.chip}</p>
        <div class="flex" style="gap:22px;margin:6px 0 4px">
          <div class="flex"><span class="grade">${u.grade}</span><div class="small" style="max-width:220px">${GRADES[u.grade]}</div></div>
          <div class="battery ${battClass(u.battery)}"><div class="cell"><div class="lvl" style="width:${u.battery}%"></div></div><div><b>${u.battery}%</b><div class="small muted">Salud batería</div></div></div>
        </div>
        <p style="margin-top:14px">${u.notes}</p>

        <div class="opt-group"><label>Detalles físicos (${u.defects.length})</label>
          <div class="defect-list">${u.defects.length ? u.defects.map((d, i) => `<div class="defect ${d.sev}" data-i="${i}"><span class="n">${i + 1}</span><div><b>${d.title}</b><span>${d.desc} · ${d.view === "back" ? "Parte trasera / marco" : "Pantalla / frontal"}</span></div></div>`).join("") : `<div class="defect" style="cursor:default"><span class="n" style="background:var(--ok)">✓</span><div><b>Sin detalles físicos visibles</b><span>Estética como nuevo.</span></div></div>`}</div>
        </div>

        <div class="opt-group"><label>Pruebas funcionales · ${okCount}/${checks.length} al 100 %</label>
          <div class="check-list">${checks.map((c) => `<div class="check-item ${c.s}"><span class="st ${c.s}">${c.s === "ok" ? "✓" : c.s === "warn" ? "!" : "✕"}</span><div>${c.label}${c.note ? `<small>${c.note}</small>` : ""}</div></div>`).join("")}</div>
        </div>

        <div class="glass card" style="padding:20px;margin:20px 0">
          <div class="flex" style="justify-content:space-between"><div><span class="small muted">Precio</span><div class="title-md">${fmt(u.price)} <s class="small muted" style="font-weight:500">${fmt(newPrice)} nuevo</s></div></div>
          <div class="flex small" style="color:var(--ok);font-weight:700"><span style="width:22px">${ICON.shield}</span> Garantía ${STORE.warrantyUsedMonths} meses</div></div>
        </div>
        <div class="flex">
          <a class="btn primary" target="_blank" rel="noopener" href="${waLink(`Hola, me interesa el ${m.name} USADO (SKU ${u.sku}, ${u.storage}, ${m.colors[u.color].name}) por ${fmt(u.price)}. ¿Sigue disponible?`)}">${ICON.wa} Lo quiero</a>
          <a class="btn" target="_blank" rel="noopener" href="${waLink(`Hola, ¿me pueden enviar un video del ${m.name} usado SKU ${u.sku}?`)}">Pedir video real</a>
        </div>
      </div></div>`);
    const v = mountViewer(m, () => ({ color: u.color, defects: u.defects }), { hotspots: true });
    box.querySelectorAll(".defect[data-i]").forEach((el) => el.addEventListener("click", () => v.focus(+el.dataset.i)));
    box.querySelector(".viewer").addEventListener("click", (e) => { const h = e.target.closest(".hotspot"); if (h) v.focus(+h.dataset.i); });
  }

  // ---------- pruebas (sección inferior) ----------
  const icons = ["🙂", "📱", "🌗", "📷", "🤳", "🎙️", "🔊", "📞", "📶", "📡", "⚡", "🔘"];
  document.getElementById("checksGrid").innerHTML = CHECKS.map(([, l], i) => `<div class="glass card hover reveal" style="padding:20px;transition-delay:${(i % 4) * 60}ms"><div style="font-size:26px">${icons[i]}</div><b>${l}</b><p class="small" style="margin:6px 0 0">Verificado y reportado en la ficha.</p></div>`).join("");
  observeReveal();

  render();
  if (params.get("tipo")) setTimeout(() => document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" }), 300);
})();
