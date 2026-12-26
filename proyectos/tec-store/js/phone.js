// =========================================================
// Imagen de cada iPhone en tarjetas y fichas.
// Usa las imágenes de assets/img/equipos/, generadas con nuestros propios
// modelos 3D (js/iphone3d.js), y dibuja encima las marcas de uso.
// =========================================================
(function () {
  let uid = 0;
  const W = 200, H = 410;

  // --- utilidades de color ---
  const hex2rgb = (h) => { h = h.replace("#", ""); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)); };
  const rgb2hex = (r) => "#" + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const lum = (h) => { const [r, g, b] = hex2rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
  const lighten = (h, t) => mix(h, "#ffffff", t);
  const darken = (h, t) => mix(h, "#000000", t);

  // pseudo aleatorio determinista
  const rng = (seed) => () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };

  // ---------- defectos ----------
  function drawDefect(d, i) {
    const R = rng(Math.round(d.x * 31 + d.y * 17 + i * 7));
    const { x, y } = d;
    if (d.type === "crack") {
      let s = "";
      const arms = 6 + Math.floor(R() * 3);
      for (let a = 0; a < arms; a++) {
        let ang = (a / arms) * Math.PI * 2 + R() * .6, px = x, py = y, pts = `${px},${py}`;
        const len = 30 + R() * 70;
        for (let k = 0; k < 6; k++) {
          ang += (R() - .5) * .7; const step = len / 6;
          px += Math.cos(ang) * step; py += Math.sin(ang) * step;
          px = Math.max(12, Math.min(188, px)); py = Math.max(8, Math.min(402, py));
          pts += ` ${px.toFixed(1)},${py.toFixed(1)}`;
          if (R() > .7) { const bx = px + Math.cos(ang + 1.2) * 14, by = py + Math.sin(ang + 1.2) * 14; s += `<polyline points="${px},${py} ${bx},${by}" fill="none" stroke="#fff" stroke-width=".4" opacity=".75"/>`; }
        }
        s += `<polyline points="${pts}" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="1" transform="translate(.35 .5)"/>
              <polyline points="${pts}" fill="none" stroke="#fff" stroke-width=".6" opacity=".92"/>`;
      }
      return `<g class="defect-art">${s}<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity=".85"/><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#fff" stroke-width=".6" opacity=".7"/></g>`;
    }
    if (d.type === "dent") {
      const pts = Array.from({ length: 11 }, (_, k) => { const a = k / 11 * Math.PI * 2, r = 5.2 + R() * 3.2; return [x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * .85]; });
      const poly = (k, dx = 0, dy = 0) => pts.map(([a, b]) => `${(x + (a - x) * k + dx).toFixed(1)},${(y + (b - y) * k + dy).toFixed(1)}`).join(" ");
      let nicks = ""; for (let k = 0; k < 5; k++) { const a = R() * 6.28, r = 8 + R() * 5; nicks += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(.4 + R() * .7).toFixed(1)}" fill="#d9dbe0" opacity=".8"/>`; }
      return `<g class="defect-art">
        <polygon points="${poly(1.35)}" fill="#000" opacity=".22"/>
        <polygon points="${poly(1)}" fill="#55575d"/><polygon points="${poly(.92, .9, 1.1)}" fill="#a9acb3"/><polygon points="${poly(.6, -.3, -.4)}" fill="#6e7178"/>
        <polyline points="${pts.slice(1, 6).map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="#fff" stroke-width=".7" opacity=".85" stroke-linejoin="round"/>${nicks}</g>`;
    }
    if (d.type === "scratch") {
      let s = "";
      for (let k = 0; k < 5; k++) {
        const x1 = x + (R() - .5) * 50, y1 = y + (R() - .5) * 40, l = 18 + R() * 30, a = -.6 + R() * .4;
        s += `<line x1="${x1}" y1="${y1}" x2="${x1 + Math.cos(a) * l}" y2="${y1 + Math.sin(a) * l}" stroke="#fff" stroke-width="${.5 + R() * .6}" opacity="${.55 + R() * .35}" stroke-linecap="round"/>`;
      }
      return `<g class="defect-art">${s}</g>`;
    }
    if (d.type === "chip") {
      const p = Array.from({ length: 7 }, (_, k) => { const a = k / 7 * Math.PI * 2, r = 3 + R() * 4; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(" ");
      return `<g class="defect-art"><polygon points="${p}" fill="rgba(255,255,255,.9)" stroke="rgba(0,0,0,.4)" stroke-width=".6"/></g>`;
    }
    if (d.type === "scuff") {
      return `<g class="defect-art"><rect x="${x - 4}" y="${y - 22}" width="8" height="44" rx="4" fill="rgba(255,255,255,.55)" filter="url(#blurD)"/></g>`;
    }
    return "";
  }

  // Las marcas se guardan en data.js sobre un dibujo de 200 × 410 con el cuerpo de 184 de ancho.
  // Los modelos 3D respetan el ancho real de cada equipo, así que x se ajusta a su silueta.
  const bodyW = (m) => (402 * IPHONE3D.size(m)[0]) / IPHONE3D.fit(m);
  const defectPos = (m, d) => ({ ...d, x: 100 + (d.x - 100) * (bodyW(m) / 184) });

  const outlinePath = (w, h, r, cx, cy) => IPHONE3D.outline(w, h, r, 14).map(([x, y], i) => `${i ? "L" : "M"}${(cx + x).toFixed(1)},${(cy + y).toFixed(1)}`).join("") + "Z";
  const imageURL = (m, col, view) => `assets/img/equipos/${m.id}-${col.hex.slice(1)}-${view}.webp`;

  // Si falta la imagen (por ejemplo, cambiaste un color en data.js) se dibuja en el momento
  const made = {};
  window.phoneImgFallback = (el) => {
    el.removeAttribute("onerror");
    const { m, c, v } = el.dataset, key = `${m}|${c}|${v}`;
    if (!IPHONE3D.supported()) return;
    made[key] = made[key] || IPHONE3D.still(modelById(m), { color: +c, view: v, h: 984 }).toDataURL("image/webp", .9);
    el.setAttribute("href", made[key]);
  };

  /**
   * phoneSVG(model, { color, view: "back" | "front" | (plegable) "open" | "par", defects, skin })
   * Imagen del modelo 3D (js/iphone3d.js) + marcas de uso o lámina encima, en un lienzo de 200 × 410.
   */
  function phoneSVG(m, o = {}) {
    const id = ++uid, view = o.view || "back", ci = m.colors[o.color] ? o.color : 0, col = m.colors[ci];
    const defects = (o.defects || []).filter((d) => d.view === view).map((d) => defectPos(m, d));
    const [w, h] = IPHONE3D.size(m), k = 402 / IPHONE3D.fit(m), D = IPHONE3D.design(m), bw = bodyW(m), body = outlinePath(bw, h * k, D.R * k, 100, 205);
    if (view === "par") return `<svg class="ph-svg" viewBox="0 0 440 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${m.name} ${col.name}, cerrado y abierto"><image href="${imageURL(m, col, view)}" width="440" height="300" data-m="${m.id}" data-c="${ci}" data-v="${view}" onerror="phoneImgFallback(this)"/></svg>`;
    let skin = "";
    if (o.skin && view === "back") {
      const [bx, by, b0, bh, br] = D.b, W = b0 || w - bx * 2, left = 100 - bw / 2, g = 1, f = D.flash, out = f[0] > bx + W;
      const inner = outlinePath(bw - 3.4 * k, 402 - 3.4 * k, (D.R - 1.4) * k, 100, 205);
      skin = `<defs><mask id="mk${id}"><path d="${inner}" fill="#fff"/>
          <path d="${outlinePath((W + g * 2) * k, (bh + g * 2) * k, (br + g) * k, left + (bx + W / 2) * k, 4 + (by + bh / 2) * k)}" fill="#000"/>${out ? `<circle cx="${left + f[0] * k}" cy="${4 + f[1] * k}" r="${(f[2] + .7) * k}" fill="#000"/>` : ""}</mask>
          <linearGradient id="sl${id}" x1=".1" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".3" stop-color="#fff" stop-opacity=".05"/><stop offset=".6" stop-color="#000" stop-opacity=".02"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>
        <g mask="url(#mk${id})"><g transform="translate(100 205) scale(1.12 1.02) translate(-100 -205)">${o.skin(id)}</g><path d="${body}" fill="url(#sl${id})"/><path d="${inner}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".8"/></g>`;
    }
    return `<svg class="ph-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${m.name} ${col.name}">
      <defs><clipPath id="cp${id}"><path d="${body}"/></clipPath><filter id="blurD"><feGaussianBlur stdDeviation="1.5"/></filter></defs>
      <image href="${imageURL(m, col, view)}" width="${W}" height="${H}" data-m="${m.id}" data-c="${ci}" data-v="${view}" onerror="phoneImgFallback(this)"/>
      ${skin}
      ${defects.length ? `<g clip-path="url(#cp${id})">${defects.map(drawDefect).join("")}</g>` : ""}
    </svg>`;
  }

  // Marcas de un lado como textura para el visor 3D
  function defectLayer(m, defects, view) {
    const list = (defects || []).filter((d) => d.view === view).map((d) => defectPos(m, d));
    if (!list.length) return Promise.resolve(null);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="2050" viewBox="0 0 ${W} ${H}"><defs><filter id="blurD"><feGaussianBlur stdDeviation="1.5"/></filter></defs>${list.map(drawDefect).join("")}</svg>`;
    return new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = 1000; c.height = 2050; c.getContext("2d").drawImage(i, 0, 0); ok(c); }; i.onerror = () => ok(null); i.src = "data:image/svg+xml," + encodeURIComponent(svg); });
  }

  // Piezas para dibujar cosas sobre un equipo (fundas, vidrios): siluetas en el lienzo de 200 × 410; "off" en mm hacia afuera
  function phoneParts(m) {
    const [w, h] = IPHONE3D.size(m), k = 402 / h, D = IPHONE3D.design(m), bw = bodyW(m), left = 100 - bw / 2, [bx, by, b0, bh, br] = D.b, W0 = b0 || w - bx * 2, f = D.flash;
    return {
      k, body: (off = 0) => outlinePath(bw + off * 2 * k, 402 + off * 2 * k, (D.R + off) * k, 100, 205),
      bump: (off = 0) => outlinePath((W0 + off * 2) * k, (bh + off * 2) * k, (br + off) * k, left + (bx + W0 / 2) * k, 4 + (by + bh / 2) * k),
      flash: f[0] > bx + W0 ? { x: left + f[0] * k, y: 4 + f[1] * k, r: f[2] * k } : null, // solo si está fuera del módulo
      image: (view = "back", ci = 0) => `<image href="${imageURL(m, m.colors[ci], view)}" width="${W}" height="${H}" data-m="${m.id}" data-c="${ci}" data-v="${view}" onerror="phoneImgFallback(this)"/>`,
    };
  }

  // Devuelve HTML: tu foto real si STORE.useRealImages = true, si no la imagen del modelo 3D
  function phoneHTML(m, o = {}) {
    const svg = phoneSVG(m, o);
    if (window.STORE?.useRealImages && !(o.defects && o.defects.length)) {
      const src = `assets/img/iphone/${m.id}-${o.view || "back"}.png`;
      const holder = `ph${++uid}`;
      window.__phFallback = window.__phFallback || {};
      window.__phFallback[holder] = svg;
      return `<img src="${src}" alt="${m.name}" data-h="${holder}" onerror="this.outerHTML=window.__phFallback[this.dataset.h]">`;
    }
    return svg;
  }

  window.phoneSVG = phoneSVG;
  window.phoneHTML = phoneHTML;
  window.phoneParts = phoneParts;
  window.phoneDefects = { pos: defectPos, layer: defectLayer };
  window.colorUtil = { mix, lighten, darken, lum };
})();
