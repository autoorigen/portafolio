// =========================================================
// Ilustraciones vectoriales de iPhone (hechas a mano en SVG)
// No son renders oficiales de Apple: sirven de marcador visual
// hasta que pongas tus propias fotos (ver assets/img/LEEME.md).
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

  function lens(cx, cy, r, ring, id) {
    return `
      <circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="${ring}" stroke="${lighten(ring, .35)}" stroke-width="1"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0b0c10"/>
      <circle cx="${cx}" cy="${cy}" r="${r * .72}" fill="url(#lg${id})"/>
      <circle cx="${cx}" cy="${cy}" r="${r * .3}" fill="#05060a"/>
      <circle cx="${cx - r * .32}" cy="${cy - r * .32}" r="${r * .16}" fill="#fff" opacity=".55"/>`;
  }
  const flash = (cx, cy, r = 5) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f6efe0" stroke="#bbb" stroke-width=".6"/><circle cx="${cx}" cy="${cy}" r="${r * .5}" fill="#ffe7a8" opacity=".8"/>`;
  const dotSensor = (cx, cy, r = 4) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1a1b20"/>`;

  function cameraModule(design, body, id) {
    const dark = lum(body) < 0.35;
    const mod = dark ? lighten(body, .08) : darken(body, .06);
    const ring = dark ? lighten(body, .18) : darken(body, .25);
    const modStroke = dark ? lighten(body, .25) : "rgba(255,255,255,.8)";
    switch (design) {
      case "n13": case "n14": case "di15": {
        const s = design === "n13" ? 70 : 74;
        return `<rect x="22" y="20" width="${s}" height="${s}" rx="20" fill="${mod}" stroke="${modStroke}" stroke-width="1.2"/>
          ${lens(42, 40, 12, ring, id)}${lens(22 + s - 20, 20 + s - 20, 12, ring, id)}
          ${flash(22 + s - 18, 38, 4)}${dotSensor(40, 20 + s - 18, 2)}`;
      }
      case "n13p": case "di14p": case "di15p": case "di16p": {
        const s = design === "n13p" ? 86 : 90;
        const r = design === "n13p" ? 15 : 16;
        return `<rect x="18" y="16" width="${s}" height="${s}" rx="24" fill="${mod}" stroke="${modStroke}" stroke-width="1.2"/>
          ${lens(42, 40, r, ring, id)}${lens(42, 16 + s - 24, r, ring, id)}${lens(18 + s - 24, 16 + s / 2, r, ring, id)}
          ${flash(18 + s - 22, 30, 5)}${dotSensor(18 + s - 22, 16 + s - 14, 5)}`;
      }
      case "di16": case "di17": {
        return `<rect x="22" y="20" width="44" height="90" rx="22" fill="${mod}" stroke="${modStroke}" stroke-width="1.2"/>
          ${lens(44, 42, 14, ring, id)}${lens(44, 88, 14, ring, id)}
          ${flash(80, 40, 4.5)}${dotSensor(80, 56, 2)}`;
      }
      case "air": {
        return `<rect x="12" y="20" width="176" height="50" rx="25" fill="${mod}" stroke="${modStroke}" stroke-width="1.2"/>
          ${lens(38, 45, 15, ring, id)}${flash(72, 45, 5)}${dotSensor(90, 45, 2.5)}`;
      }
      case "p17": case "p18": {
        const plate = dark ? lighten(body, .12) : lighten(body, .25);
        return `<rect x="9" y="12" width="182" height="116" rx="30" fill="${plate}" stroke="${modStroke}" stroke-width="1.2"/>
          <rect x="9" y="12" width="182" height="116" rx="30" fill="url(#sheen${id})" opacity=".6"/>
          ${lens(42, 44, 17, ring, id)}${lens(42, 96, 17, ring, id)}${lens(86, 70, 17, ring, id)}
          ${flash(158, 46, 6)}${dotSensor(158, 94, 6)}${dotSensor(140, 70, 2)}`;
      }
    }
    return "";
  }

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
          if (R() > .7) { const bx = px + Math.cos(ang + 1.2) * 14, by = py + Math.sin(ang + 1.2) * 14; s += `<polyline points="${px},${py} ${bx},${by}" fill="none" stroke="#fff" stroke-width=".7" opacity=".8"/>`; }
        }
        s += `<polyline points="${pts}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.8" transform="translate(.6 .8)"/>
              <polyline points="${pts}" fill="none" stroke="#fff" stroke-width="1.1" opacity=".95"/>`;
      }
      return `<g class="defect-art">${s}<circle cx="${x}" cy="${y}" r="4" fill="#fff" opacity=".85"/><circle cx="${x}" cy="${y}" r="9" fill="none" stroke="#fff" stroke-width=".6" opacity=".7"/></g>`;
    }
    if (d.type === "dent") {
      return `<g class="defect-art">
        <ellipse cx="${x}" cy="${y}" rx="10" ry="7" fill="rgba(0,0,0,.5)"/>
        <ellipse cx="${x + 1.5}" cy="${y + 1.2}" rx="6" ry="4" fill="rgba(255,255,255,.6)"/>
        <path d="M${x - 8},${y - 3} q4,6 9,1 q4,-4 8,2" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="1"/>
        <circle cx="${x - 3}" cy="${y + 4}" r="1.3" fill="#c9ccd4"/></g>`;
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

  /**
   * phoneSVG(model, { color, view, defects, wall })
   */
  function phoneSVG(m, o = {}) {
    const id = ++uid;
    const col = m.colors[o.color || 0] || m.colors[0];
    const body = col.hex;
    const view = o.view || "back";
    const titanium = /p$/.test(m.design) && m.gen >= 15 && m.gen <= 16;
    const frame = titanium ? mix(body, "#9a9ca3", .45) : (m.design === "p17" || m.design === "p18" ? lighten(body, .05) : mix(body, "#b8bcc6", m.design.includes("p") ? .55 : .2));
    const frameHi = lighten(frame, .5), frameLo = darken(frame, .35);
    const defects = (o.defects || []).filter((d) => d.view === view);
    const glassBack = body;
    const frosted = m.gen >= 15 && !/p17|p18|air/.test(m.design);

    const defs = `<defs>
      <linearGradient id="fr${id}" x1="0" x2="1"><stop offset="0" stop-color="${frameLo}"/><stop offset=".08" stop-color="${frameHi}"/><stop offset=".5" stop-color="${frame}"/><stop offset=".92" stop-color="${frameHi}"/><stop offset="1" stop-color="${frameLo}"/></linearGradient>
      <linearGradient id="bk${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lighten(glassBack, .18)}"/><stop offset=".55" stop-color="${glassBack}"/><stop offset="1" stop-color="${darken(glassBack, .12)}"/></linearGradient>
      <linearGradient id="sheen${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="lg${id}" cx=".4" cy=".35"><stop offset="0" stop-color="#4b4f9a"/><stop offset=".45" stop-color="#1c1d3a"/><stop offset="1" stop-color="#07080e"/></radialGradient>
      <linearGradient id="wp${id}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${o.wall?.[0] || "#8f7bff"}"/><stop offset=".5" stop-color="${o.wall?.[1] || "#4f8fff"}"/><stop offset="1" stop-color="${o.wall?.[2] || mix(body, "#7fe6ff", .5)}"/></linearGradient>
      <radialGradient id="wpg${id}" cx=".25" cy=".2" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <filter id="blurD"><feGaussianBlur stdDeviation="1.5"/></filter>
      <clipPath id="cp${id}"><rect x="12" y="8" width="176" height="394" rx="31"/></clipPath>
      <clipPath id="sc${id}"><rect x="17" y="13" width="166" height="384" rx="27"/></clipPath>
    </defs>`;

    const buttons = view === "back"
      ? `<rect x="191" y="88" width="4" height="22" rx="2" fill="url(#fr${id})"/><rect x="191" y="122" width="4" height="38" rx="2" fill="url(#fr${id})"/><rect x="191" y="168" width="4" height="38" rx="2" fill="url(#fr${id})"/><rect x="5" y="130" width="4" height="56" rx="2" fill="url(#fr${id})"/>`
      : `<rect x="5" y="88" width="4" height="22" rx="2" fill="url(#fr${id})"/><rect x="5" y="122" width="4" height="38" rx="2" fill="url(#fr${id})"/><rect x="5" y="168" width="4" height="38" rx="2" fill="url(#fr${id})"/><rect x="191" y="130" width="4" height="56" rx="2" fill="url(#fr${id})"/>`;

    let inner;
    if (view === "back") {
      const p17glass = (m.design === "p17" || m.design === "p18")
        ? `<rect x="40" y="250" width="120" height="120" rx="20" fill="${darken(body, .04)}" opacity=".35"/>` : "";
      inner = `
        <rect x="12" y="8" width="176" height="394" rx="31" fill="url(#bk${id})"/>
        ${frosted ? `<rect x="12" y="8" width="176" height="394" rx="31" fill="#fff" opacity=".08"/>` : ""}
        <g clip-path="url(#cp${id})">
          ${o.skin ? o.skin(id) : ""}
          ${o.skin ? "" : p17glass}
          <circle cx="100" cy="230" r="44" fill="none" stroke="${lum(body) < .4 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.04)"}" stroke-width="5"/>
          ${cameraModule(m.design, body, id)}
          ${defects.map(drawDefect).join("")}
          <rect x="12" y="8" width="176" height="394" rx="31" fill="url(#sheen${id})"/>
        </g>`;
    } else {
      const notch = m.design.startsWith("n")
        ? `<path d="M${m.design === "n13p" ? 66 : 64},13 h${m.design === "n13p" ? 68 : 72} v6 q0,14 -14,14 h-${m.design === "n13p" ? 40 : 44} q-14,0 -14,-14z" fill="#05060a"/>`
        : `<rect x="${m.design === "p18" ? 78 : 72}" y="22" width="${m.design === "p18" ? 44 : 56}" height="17" rx="8.5" fill="#05060a"/>`;
      inner = `
        <rect x="12" y="8" width="176" height="394" rx="31" fill="#0a0b10"/>
        <g clip-path="url(#sc${id})">
          <rect x="17" y="13" width="166" height="384" fill="url(#wp${id})"/>
          <circle cx="40" cy="330" r="110" fill="${mix(body, "#c6a6ff", .4)}" opacity=".55"/>
          <circle cx="170" cy="120" r="80" fill="#7fe6ff" opacity=".35"/>
          <rect x="17" y="13" width="166" height="384" fill="url(#wpg${id})"/>
          <text x="100" y="96" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="11" fill="#fff" opacity=".85">sábado 19 de diciembre</text>
          <text x="100" y="140" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="50" font-weight="600" fill="#fff" opacity=".95">9:41</text>
          <rect x="70" y="384" width="60" height="4" rx="2" fill="#fff" opacity=".8"/>
          ${notch}
          ${defects.map(drawDefect).join("")}
          <rect x="17" y="13" width="166" height="384" fill="url(#sheen${id})" opacity=".7"/>
        </g>`;
    }

    return `<svg class="ph-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${m.name} ${col.name}">
      ${defs}
      ${buttons}
      <rect x="8" y="4" width="184" height="402" rx="35" fill="url(#fr${id})"/>
      <rect x="9.5" y="5.5" width="181" height="399" rx="34" fill="none" stroke="${frameHi}" stroke-width="1" opacity=".8"/>
      ${inner}
    </svg>`;
  }

  // Devuelve HTML: tu foto real si STORE.useRealImages = true, si no la ilustración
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
  window.colorUtil = { mix, lighten, darken, lum };
})();
