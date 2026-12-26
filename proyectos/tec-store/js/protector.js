(function () {
  const GLASS = [
    { k: "clear", n: "Transparente HD", d: "99 % claridad, 9H", p: 45000 },
    { k: "matte", n: "Mate", d: "Sin reflejos ni huellas", p: 55000 },
    { k: "privacy", n: "Antiespía", d: "Privacidad lateral 30°", p: 65000 },
    { k: "ceramic", n: "Cerámico flexible", d: "No se quiebra en pedazos", p: 60000 },
    { k: "bluelight", n: "Anti luz azul", d: "Descansa la vista de noche", p: 55000 },
  ];
  const COVER = [
    { k: "std", n: "2.5D borde a borde", d: "Clásico, compatible con forros", p: 0 },
    { k: "full", n: "Full glue 9D", d: "Adhesivo total, borde negro", p: 10000 },
    { k: "frame", n: "Con marco instalador", d: "Instalación perfecta en casa", p: 15000 },
  ];
  const SKINS = [
    { k: "iri", n: "Tornasol", bg: "linear-gradient(135deg,#8f7bff,#5fb4ff,#c6a6ff,#7fe6ff)" },
    { k: "holo", n: "Holográfico", bg: "linear-gradient(135deg,#ffd1f5,#c3f0ff,#d9c7ff,#fff5c2,#b5ffe1)" },
    { k: "carbon", n: "Fibra carbono", bg: "repeating-linear-gradient(45deg,#1d1f26 0 4px,#30333d 4px 8px)" },
    { k: "marble", n: "Mármol", bg: "radial-gradient(circle at 30% 30%,#fff,#e5e5ea 40%,#c9cad3)" },
    { k: "chrome", n: "Cromado", bg: "linear-gradient(160deg,#f6f7fa,#9aa0ad 45%,#eef0f4 55%,#7d8494)" },
    { k: "solid", n: "Color sólido", bg: "#7b61ff" },
    { k: "photo", n: "Tu foto", bg: "repeating-linear-gradient(45deg,#e8ebf1 0 8px,#f6f7fa 8px 16px)" },
  ];
  const EXTRAS = [
    { k: "cam", n: "Protector de cámara", d: "Anillos individuales por lente", p: 35000 },
    { k: "pack", n: "Pack x2 vidrios", d: "Lleva uno de repuesto", p: 30000 },
    { k: "install", n: "Instalación en tienda", d: "Sin burbujas, gratis", p: 0 },
  ];
  const SKIN_PRICE = 45000;

  const params = new URLSearchParams(location.search);
  const init = () => ({ model: "17-pro-max", color: 0, glass: params.get("vidrio") && GLASS.some((g) => g.k === params.get("vidrio")) ? params.get("vidrio") : "clear", cover: "std", skinOn: true, skin: "iri", skinColor: "#7b61ff", photo: null, text: "", font: "Inter, sans-serif|800", extras: { install: true } });
  let S = init();

  const $ = (id) => document.getElementById(id);
  $("model").innerHTML = MODELS.filter((m) => !m.fold).reverse().map((m) => `<option value="${m.id}">${m.name}</option>`).join("");

  const optCards = (el, list, key) => {
    $(el).innerHTML = list.map((o) => `<button class="opt-card ${S[key] === o.k ? "active" : ""}" data-k="${o.k}">${o.p ? `<span class="plus">${key === "cover" ? "+" : ""}${fmt(o.p)}</span>` : key === "cover" ? `<span class="plus">Incluido</span>` : ""}<b>${o.n}</b><span>${o.d}</span></button>`).join("");
    $(el).onclick = (e) => { const b = e.target.closest(".opt-card"); if (!b) return; S[key] = b.dataset.k; $(el).querySelectorAll(".opt-card").forEach((x) => x.classList.toggle("active", x === b)); update(true); };
  };

  function drawSkins() {
    $("skinOpts").innerHTML = SKINS.map((s) => `<div class="skin-opt ${S.skin === s.k ? "active" : ""}" data-k="${s.k}" style="background:${s.k === "solid" ? S.skinColor : s.k === "photo" && S.photo ? `url(${S.photo}) center/cover` : s.bg}"><span>${s.n}</span></div>`).join("");
  }
  $("skinOpts").onclick = (e) => { const o = e.target.closest(".skin-opt"); if (!o) return; if (o.dataset.k === "photo" && !S.photo) { $("skinFile").click(); return; } S.skin = o.dataset.k; drawSkins(); update(true); };
  $("skinColor").oninput = (e) => { S.skinColor = e.target.value; S.skin = "solid"; drawSkins(); update(); };
  $("skinFile").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { S.photo = r.result; S.skin = "photo"; drawSkins(); update(true); toast("Foto cargada en la vista previa"); };
    r.readAsDataURL(f);
  };
  $("skinText").oninput = (e) => { S.text = e.target.value; update(); };
  $("skinFont").onchange = (e) => { S.font = e.target.value; update(); };
  $("skinToggle").onclick = () => { S.skinOn = !S.skinOn; $("skinToggle").classList.toggle("on", S.skinOn); $("skinBox").style.display = S.skinOn ? "" : "none"; update(true); };
  $("model").onchange = (e) => { S.model = e.target.value; S.color = 0; update(true); };

  function drawExtras() {
    $("extras").innerHTML = EXTRAS.map((x) => `<div class="row-toggle"><div><b>${x.n}</b> <span class="small" style="color:var(--violet);font-weight:700">${x.p ? "+" + fmt(x.p) : "Gratis"}</span><div class="small muted">${x.d}</div></div><button class="toggle ${S.extras[x.k] ? "on" : ""}" data-k="${x.k}"></button></div>`).join("");
  }
  $("extras").onclick = (e) => { const t = e.target.closest(".toggle"); if (!t) return; S.extras[t.dataset.k] = !S.extras[t.dataset.k]; t.classList.toggle("on"); update(); };

  // Lámina trasera dentro del SVG del teléfono
  function skinSVG(id) {
    const [ff, fw] = S.font.split("|");
    let fill = "", defs = "";
    const rect = (f) => `<rect x="12" y="8" width="176" height="394" fill="${f}"/>`;
    switch (S.skin) {
      case "iri": defs = `<linearGradient id="sk${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f7bff"/><stop offset=".35" stop-color="#5fb4ff"/><stop offset=".65" stop-color="#c6a6ff"/><stop offset="1" stop-color="#7fe6ff"/></linearGradient>`; fill = rect(`url(#sk${id})`); break;
      case "holo": defs = `<linearGradient id="sk${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1f5"/><stop offset=".25" stop-color="#c3f0ff"/><stop offset=".5" stop-color="#d9c7ff"/><stop offset=".75" stop-color="#fff5c2"/><stop offset="1" stop-color="#b5ffe1"/></linearGradient>`; fill = rect(`url(#sk${id})`); break;
      case "carbon": defs = `<pattern id="sk${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#1d1f26"/><rect width="4" height="8" fill="#30333d"/></pattern>`; fill = rect(`url(#sk${id})`); break;
      case "marble": defs = `<filter id="mf${id}"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .55  0 0 0 0 .62  0 0 0 -2.2 1.6"/></filter>`; fill = rect("#f3f3f6") + `<rect x="12" y="8" width="176" height="394" filter="url(#mf${id})"/>`; break;
      case "chrome": defs = `<linearGradient id="sk${id}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#f6f7fa"/><stop offset=".45" stop-color="#9aa0ad"/><stop offset=".55" stop-color="#eef0f4"/><stop offset="1" stop-color="#7d8494"/></linearGradient>`; fill = rect(`url(#sk${id})`); break;
      case "solid": fill = rect(S.skinColor); break;
      case "photo": fill = S.photo ? `<image href="${S.photo}" x="12" y="8" width="176" height="394" preserveAspectRatio="xMidYMid slice"/>` : rect("#ddd"); break;
    }
    const dark = ["carbon"].includes(S.skin) || (S.skin === "solid" && colorUtil.lum(S.skinColor) < .45) || S.skin === "photo";
    const txt = S.text ? `<text x="100" y="300" text-anchor="middle" font-family="${ff}" font-weight="${fw}" font-size="${S.text.length > 8 ? 20 : 28}" fill="${dark ? "#fff" : "#1b1d27"}" opacity=".9" ${S.skin === "photo" ? 'style="paint-order:stroke" stroke="rgba(0,0,0,.35)" stroke-width="2"' : ""}>${S.text.replace(/[<>&"]/g, "")}</text>` : "";
    return `<defs>${defs}</defs>${fill}${txt}`;
  }

  function update(animate) {
    const m = modelById(S.model);
    const g = GLASS.find((x) => x.k === S.glass), c = COVER.find((x) => x.k === S.cover);
    const front = $("pvFront"), back = $("pvBack");
    front.innerHTML = phoneSVG(m, { view: "front", color: S.color }) + `<div class="fx ${S.glass} cov-${S.cover}"></div>`;
    back.innerHTML = phoneSVG(m, { view: "back", color: S.color, skin: S.skinOn ? skinSVG : null });
    if (animate) [front, back].forEach((el, i) => el.animate([{ transform: "translateY(0) rotate(0)" }, { transform: `translateY(-14px) rotate(${i ? 4 : -4}deg) scale(1.03)` }, { transform: "none" }], { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)" }));
    $("pvName").textContent = `${m.name} · ${g.n} · ${c.n}${S.skinOn ? " · Lámina " + SKINS.find((s) => s.k === S.skin).n : ""}`;

    const lines = [[`Vidrio ${g.n}`, g.p]];
    if (c.p) lines.push([c.n, c.p]);
    if (S.skinOn) lines.push([`Lámina trasera (${SKINS.find((s) => s.k === S.skin).n}${S.text ? `, texto "${S.text}"` : ""})`, SKIN_PRICE]);
    EXTRAS.forEach((x) => S.extras[x.k] && lines.push([x.n, x.p]));
    const total = lines.reduce((a, l) => a + l[1], 0);
    $("summary").innerHTML = `<b>Resumen · ${m.name}</b>${lines.map(([n, p]) => `<div class="line"><span>${n}</span><span>${p ? fmt(p) : "Gratis"}</span></div>`).join("")}<div class="line total"><span>Total</span><span class="iri-text">${fmt(total)}</span></div>`;
    $("order").href = waLink(`Hola, quiero un protector personalizado:\n• Equipo: ${m.name}\n${lines.map(([n, p]) => `• ${n}: ${p ? fmt(p) : "Gratis"}`).join("\n")}\nTotal: ${fmt(total)}${S.skin === "photo" && S.skinOn ? "\n(Les envío la foto por aquí)" : ""}`);
  }

  $("reset").onclick = () => {
    S = init(); $("model").value = S.model; $("skinText").value = ""; $("skinToggle").classList.add("on"); $("skinBox").style.display = "";
    optCards("glassOpts", GLASS, "glass"); optCards("covOpts", COVER, "cover"); drawSkins(); drawExtras(); update(true);
  };

  $("model").value = S.model;
  optCards("glassOpts", GLASS, "glass");
  optCards("covOpts", COVER, "cover");
  drawSkins(); drawExtras(); update();
})();
