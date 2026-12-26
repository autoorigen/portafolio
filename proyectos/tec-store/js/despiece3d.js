// =========================================================
// DESPIECE 3D — el interior de un iPhone 17 Pro, pieza por pieza (WebGL2, sin librerías)
// Geometría propia. La distribución sigue la vista interna que Apple publica para el 17 Pro
// (support.apple.com/124248) y las guías de iFixit: placa horizontal arriba, batería en
// bandeja metálica debajo, vibrador, altavoz, micrófono y USB‑C en el borde inferior.
// Las medidas de cada pieza son aproximadas: es una ilustración, no un plano de servicio.
//
//   DESPIECE.PARTS                    → [{ id, name }]
//   DESPIECE.view(canvas, opts)       → visor (ver clase View)
//     opts: solo (muestra solo la pieza elegida), image (URL de la pantalla), onPick(id), onFrame(view)
//
// Medidas en mm: x hacia la derecha y "y" hacia arriba mirando la pantalla; z hacia el cliente.
// =========================================================
(function () {
  const W = 71.9, H = 150, R = 12.8;
  const rr = (w, h, r, seg = 10) => IPHONE3D.outline(w, h, r, seg).map(([x, y]) => [x, y]);
  const circle = (r, n = 40) => Array.from({ length: n }, (_, i) => [r * Math.cos((i / n) * Math.PI * 2), r * Math.sin((i / n) * Math.PI * 2)]);
  const shift = (o, x, y) => o.map((p) => [p[0] + x, p[1] + y]);
  const hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2));
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Materiales: [color, metálico, rugosidad, tipo]  tipo 1 = nivel de carga · 2 = pantalla encendida · 3 = se enciende al elegirla
  const MAT = {
    body: [hex("#2e3b55"), 1, .42], bodyIn: [hex("#5b6478"), 1, .5], steel: [hex("#c9ccd2"), 1, .28], steelD: [hex("#8d929c"), 1, .36],
    copper: [hex("#d98a52"), 1, .3], gold: [hex("#e8bd62"), 1, .3], black: [hex("#15171c"), 0, .4], blackM: [hex("#22252c"), 0, .7], glass: [hex("#0b0c10"), 0, .05],
    backGlass: [hex("#34415d"), 0, .42], pcb: [hex("#1d5a45"), 0, .5], pcbD: [hex("#143f33"), 0, .5], chip: [hex("#2b2e36"), 0, .45], shield: [hex("#b4b8c0"), 1, .4],
    flex: [hex("#33363f"), 0, .55], batt: [hex("#1f222a"), 0, .5], cell: [hex("#1f222a"), 0, .5, 1], lens: [hex("#141a44"), 0, .04], white: [hex("#eceef3"), 0, .5],
    rubber: [hex("#3a3d46"), 0, .8], magnet: [hex("#7f8591"), 1, .45], flash: [hex("#fff0c4"), 0, .4, 3], hot: [hex("#d98a52"), 1, .34], screen: [hex("#050507"), 0, .05, 2], ir: [hex("#3a1220"), 0, .06],
  };

  // ---------------------------------------------------------
  // 1. GEOMETRÍA: láminas con grosor, aros, cilindros y cintas
  // ---------------------------------------------------------
  const area = (o) => o.reduce((s, p, i) => { const q = o[(i + 1) % o.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2;
  function earcut(o) { // triangula contornos simples (la placa tiene forma de L)
    const id = o.map((_, i) => i), out = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    let guard = 0;
    while (id.length > 3 && guard++ < 4000) {
      let cut = false;
      for (let i = 0; i < id.length; i++) {
        const a = id[(i + id.length - 1) % id.length], b = id[i], c = id[(i + 1) % id.length];
        if (cr(o[a], o[b], o[c]) <= 1e-9) continue;
        if (id.some((k) => k !== a && k !== b && k !== c && cr(o[a], o[b], o[k]) >= 0 && cr(o[b], o[c], o[k]) >= 0 && cr(o[c], o[a], o[k]) >= 0)) continue;
        out.push(a, b, c); id.splice(i, 1); cut = true; break;
      }
      if (!cut) id.splice(0, 1);
    }
    out.push(...id); return out;
  }
  // redondea las esquinas de un polígono
  function roundPoly(pts, r, n = 5) {
    const out = [];
    pts.forEach((p, i) => {
      const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]];
      const lu = Math.hypot(...u), lv = Math.hypot(...v), k = Math.min(r, lu / 2, lv / 2), A = [p[0] + u[0] / lu * k, p[1] + u[1] / lu * k], B = [p[0] + v[0] / lv * k, p[1] + v[1] / lv * k];
      for (let j = 0; j <= n; j++) { const t = j / n, s = 1 - t; out.push([s * s * A[0] + 2 * s * t * p[0] + t * t * B[0], s * s * A[1] + 2 * s * t * p[1] + t * t * B[1]]); }
    });
    return out;
  }

  const I3 = { p: (x, y, z) => [x, y, z], n: (x, y, z) => [x, y, z] };
  // eje local z → otro eje del equipo (botones, puerto, cilindros acostados)
  const axis = (o, u, v, w) => ({ p: (x, y, z) => [0, 1, 2].map((i) => o[i] + u[i] * x + v[i] * y + w[i] * z), n: (x, y, z) => [0, 1, 2].map((i) => u[i] * x + v[i] * y + w[i] * z) });

  class Mesh {
    constructor() { this.v = []; this.i = []; this.n = 0; this.lo = [1e9, 1e9, 1e9]; this.hi = [-1e9, -1e9, -1e9]; }
    vert(p, n, m, uv = [-1, -1]) {
      this.v.push(...p, ...n, ...m[0], m[1], m[2], m[3] || 0, ...uv);
      for (let k = 0; k < 3; k++) { this.lo[k] = Math.min(this.lo[k], p[k]); this.hi[k] = Math.max(this.hi[k], p[k]); }
      return this.n++;
    }
    side(o, z0, z1, m, T, flip = 1) {
      const L = o.length, N = o.map((p, i) => { const q = o[(i + 1) % L], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dy / l * flip, -dx / l * flip]; });
      const soft = (a, b) => (a[0] * b[0] + a[1] * b[1] > .75 ? [a[0] + b[0], a[1] + b[1]].map((v, _, s) => v / Math.hypot(...s)) : a);
      for (let i = 0; i < L; i++) {
        const j = (i + 1) % L, na = soft(N[i], N[(i + L - 1) % L]), nb = soft(N[i], N[j]);
        const a = this.vert(T.p(...o[i], z0), T.n(...na, 0), m), b = this.vert(T.p(...o[j], z0), T.n(...nb, 0), m), c = this.vert(T.p(...o[j], z1), T.n(...nb, 0), m), d = this.vert(T.p(...o[i], z1), T.n(...na, 0), m);
        this.i.push(a, b, c, a, c, d);
      }
    }
    face(o, z, nz, m, T, uv) { const s = this.n; o.forEach((p) => this.vert(T.p(...p, z), T.n(0, 0, nz), m, uv ? uv(p[0], p[1]) : undefined)); earcut(o).forEach((k) => this.i.push(s + k)); }
    strip(a, b, za, zb, nrm, m, T) { // une dos contornos con el mismo número de puntos
      const s = this.n, L = a.length;
      for (let i = 0; i < L; i++) { const n = nrm(i); this.vert(T.p(...a[i], za), T.n(...n), m); this.vert(T.p(...b[i], zb), T.n(...n), m); }
      for (let i = 0; i < L; i++) { const j = (i + 1) % L; this.i.push(s + i * 2, s + j * 2, s + j * 2 + 1, s + i * 2, s + j * 2 + 1, s + i * 2 + 1); }
    }
    // lámina con grosor y canto biselado; uv: textura en la cara de arriba
    slab(o, z0, z1, m, { b = .25, uv, T = I3, under } = {}) {
      if (area(o) < 0) o = o.slice().reverse();
      b = Math.min(b, (z1 - z0) * .45); const L = o.length;
      const nv = o.map((p, i) => { const a = o[(i + L - 1) % L], c = o[(i + 1) % L], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
      const inn = o.map((p, i) => [p[0] - nv[i][0] * b, p[1] - nv[i][1] * b]);
      this.side(o, z0 + b, z1 - b, m, T);
      this.strip(o, inn, z1 - b, z1, (i) => [nv[i][0] * .7, nv[i][1] * .7, .7], m, T); this.strip(o, inn, z0 + b, z0, (i) => [nv[i][0] * .7, nv[i][1] * .7, -.7], under || m, T);
      this.face(inn, z1, 1, m, T, uv); this.face(inn, z0, -1, under || m, T); return this;
    }
    // aro con grosor (marco, sellos, bobina)
    ring(o, i, z0, z1, m, { T = I3, inner } = {}) {
      this.side(o, z0, z1, m, T); this.side(i, z0, z1, inner || m, T, -1);
      this.strip(o, i, z1, z1, () => [0, 0, 1], m, T); this.strip(o, i, z0, z0, () => [0, 0, -1], m, T); return this;
    }
    box(x, y, w, h, z0, z1, m, o = {}) { return this.slab(shift(rr(w, h, o.r ?? Math.min(.6, w / 3, h / 3), o.seg ?? 2), x, y), z0, z1, m, o); }
    cyl(x, y, r, z0, z1, m, o = {}) { return this.slab(shift(circle(r, o.seg || 36), x, y), z0, z1, m, o); }
    screw(x, y, z, r = .9) { this.cyl(x, y, r, z, z + .45, MAT.steel, { seg: 14, b: .12 }); return this.cyl(x, y, r * .42, z + .4, z + .47, MAT.blackM, { seg: 6, b: .02 }); }
    // cinta flexible que sigue un camino en el plano
    band(pts, w, z0, z1, m) {
      const L = [], Rr = [];
      pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1; L.push([p[0] - dy / l * w / 2, p[1] + dx / l * w / 2]); Rr.push([p[0] + dy / l * w / 2, p[1] - dx / l * w / 2]); });
      return this.slab([...L, ...Rr.reverse()], z0, z1, m, { b: .05 });
    }
  }

  // ---------------------------------------------------------
  // 2. TEXTURAS: rótulos propios dibujados en un atlas
  // ---------------------------------------------------------
  const AT = 1024, SCR = [0, 0, 490, 1004], decals = [];
  let ax = 500, ay = 4, ah = 0;
  function decal(w, h, k, draw) { // w,h en mm · devuelve uv(x,y) centrada en (0,0)
    const pw = Math.round(w * k), ph = Math.round(h * k); if (ax + pw > AT) { ax = 500; ay += ah + 6; ah = 0; }
    const r = [ax, ay, pw, ph]; ax += pw + 6; ah = Math.max(ah, ph); decals.push({ r, k, w, h, draw });
    return (cx, cy) => (x, y) => [(r[0] + clamp((x - cx) / w + .5) * pw) / AT, (r[1] + clamp(.5 - (y - cy) / h) * ph) / AT];
  }
  const label = (lines, col = "#b9bfcc") => (g, w, h) => { g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; const s = Math.min(h / (lines.length + .6), w * 1.7 / Math.max(...lines.map((l) => l.length))); g.font = `700 ${s}px Inter, system-ui, sans-serif`; lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * s * 1.15)); };
  const uvBat = decal(58, 60, 7, (g, w, h) => {
    g.fillStyle = "#e9ecf4"; g.font = "700 5.2px Inter, system-ui, sans-serif"; g.fillText("Batería", 4, 9);
    g.fillStyle = "#99a1b3"; g.font = "500 2.6px Inter, system-ui, sans-serif"; ["Ion de litio recargable", "En bandeja metálica atornillada"].forEach((t, i) => g.fillText(t, 4, 14.5 + i * 3.8));
    g.strokeStyle = "#99a1b3"; g.lineWidth = .35; g.strokeRect(w - 13, 4.5, 8, 4.4); g.fillStyle = "#99a1b3"; g.fillRect(w - 5, 5.8, .9, 1.8);
    g.font = "500 2.1px Inter, system-ui, sans-serif"; ["No perforar ni doblar.", "Manipular solo en servicio técnico."].forEach((t, i) => g.fillText(t, 4, h - 7 + i * 3));
  });
  const uvCpu = decal(13, 11, 9, label(["CPU", "Procesador"])), uvNand = decal(12, 9, 9, label(["Memoria"])), uvModem = decal(11, 9, 9, label(["Módem", "5G"])), uvWifi = decal(9, 8, 9, label(["Wi‑Fi", "Bluetooth"])), uvPwr = decal(9, 7, 9, label(["Carga"])), uvTap = decal(26, 8, 8, label(["Vibrador"], "#5c626e"));
  const uvScreen = (x, y) => { const s = 402 / H; return [clamp(.5 + x * s / 200, .02, .98) * SCR[2] / AT, clamp(.5 - y * s / 410, .012, .988) * SCR[3] / AT]; };

  // ---------------------------------------------------------
  // 3. PIEZAS
  // off: cuánto se separa (mm) · at: orden de salida · side: lado del rótulo · g: mallas, cada una con su movimiento
  // move(f, t) → desplazamiento extra al elegir la pieza (f va de 0 a 1)
  // ---------------------------------------------------------
  const lensF = [[W / 2 - 14.5, 60.6], [W / 2 - 14.5, 41], [W / 2 - 32.4, 50.8]]; // vistas desde la pantalla
  const tx = 13.6 - W / 2; // columna de flash, micrófono y LiDAR
  const burst = (t, on = .5, per = 1.3) => { const c = (t % per) / per; return c < on ? Math.sin((c / on) * Math.PI) : 0; };
  const mk = (fn) => { const m = new Mesh(); fn(m); return m; };
  const PARTS = [
    { id: "screen", name: "Pantalla", side: 1, off: [0, 0, 152], fx: "screen", cam: [.5, 58], g: [
      { m: mk((m) => m.slab(rr(68.6, 146.7, 11.4), 3.75, 4.35, MAT.screen, { b: .28, uv: uvScreen, under: MAT.black })), move: (f) => [0, 0, 11 * f] },
      { m: mk((m) => { m.slab(rr(66.6, 144.7, 10.4), 3.05, 3.6, MAT.blackM); m.band([[-20, 20], [-20, 34], [-25, 40], [-25, 52]], 6, 2.85, 3.05, MAT.flex); }) },
      { m: mk((m) => { m.slab(rr(63, 128, 8), 2.55, 2.95, MAT.steelD); m.box(-20, 28, 12, 9, 2.1, 2.55, MAT.chip); m.box(18, -48, 9, 6, 2.1, 2.55, MAT.chip); m.box(0, 67.5, 6, 2.2, 2.3, 2.9, MAT.black); [[-28, 60], [28, 60], [-28, -60], [28, -60]].forEach(([x, y]) => m.cyl(x, y, 1, 2.2, 2.55, MAT.steel, { seg: 12 })); }), move: (f) => [0, 0, -11 * f] },
    ] },
    { id: "seal", name: "Sello contra agua", side: -1, off: [0, 0, 128], fx: "water", cam: [.5, 52], g: [{ m: mk((m) => m.ring(rr(68.8, 146.9, 11.5), rr(66.2, 144.3, 10.2), 2.2, 2.9, MAT.rubber)) }] },
    { id: "earpiece", name: "Auricular", side: 1, off: [0, 24, 108], fx: "soundUp", cam: [.35, 40], g: [
      { m: mk((m) => { m.box(3, 69.3, 25, 6.6, -.6, 2, MAT.blackM, { r: 1.6, seg: 4 }); m.box(3, 72.7, 13, 1, .4, 1.6, MAT.steel); [[-11.5, 67.4], [17.4, 67.4], [17.4, 71.2]].forEach(([x, y]) => { m.cyl(x, y, 1.7, -.4, .8, MAT.steelD, { seg: 18 }); m.screw(x, y, .8); }); m.band([[12, 66], [14, 62], [14, 58]], 2.6, -.4, -.15, MAT.gold); }) },
      { m: mk((m) => m.box(3, 69.3, 18, 4, 2, 2.35, MAT.steel, { r: 1.4, seg: 4 })), move: (f, t) => [0, 0, f * .35 * Math.sin(t * 34)] },
    ] },
    { id: "faceid", name: "Face ID y cámara frontal", side: -1, off: [0, 24, 88], fx: "faceid", cam: [.4, 40], g: [
      { m: mk((m) => {
        m.box(-.5, 59.6, 31, 8.4, -1.6, .2, MAT.steelD, { r: 2, seg: 4 }); m.cyl(9.4, 59.6, 3.3, .2, 1.9, MAT.black); m.cyl(9.4, 59.6, 2.1, 1.85, 2.05, MAT.lens); m.cyl(9.4, 59.6, .8, 2.02, 2.1, MAT.black, { seg: 16, b: .02 });
        m.cyl(-11, 59.6, 2.9, .2, 1.7, MAT.black); m.cyl(-11, 59.6, 1.8, 1.65, 1.8, MAT.ir); m.box(-3.4, 59.6, 5.6, 5.4, .2, 1.5, MAT.black); m.box(-3.4, 59.6, 3.6, 3.4, 1.45, 1.6, MAT.ir); m.box(3.2, 59.6, 3.6, 3.6, .2, 1.2, MAT.gold);
        m.band([[-12, 56], [-14, 50], [-20, 47], [-20, 40]], 4, -1.2, -.95, MAT.flex); m.box(-20, 38.4, 6.5, 3, -1.3, -.4, MAT.black);
      }) },
    ] },
    { id: "battery", name: "Batería", side: 1, off: [0, -26, 86], fx: "charge", cam: [.5, 52], g: [
      { m: mk((m) => { m.slab(shift(rr(59, 64, 4.5, 6), 0, -21), -1.3, 2.1, MAT.cell, { b: .7, uv: uvBat(0, -21) }); m.band([[-17, 10], [-17, 16], [-13, 19]], 5, .1, .35, MAT.flex); m.box(-11, 20, 8, 3.2, -.1, .9, MAT.black); m.box(-11, 20, 6, 1.4, .85, 1, MAT.gold, { b: .03 }); }) },
    ] },
    { id: "thermal", name: "Cámara de vapor y bandeja", side: -1, off: [0, -20, 60], fx: "heat", cam: [.5, 50], g: [
      { m: mk((m) => { m.slab(roundPoly([[-32.5, -55], [32.5, -55], [32.5, 27], [8, 27], [8, 14], [-32.5, 14]], 3), -2, -1.45, MAT.steel, { b: .12 }); [[-30.4, -52.5], [30.4, -52.5], [-30.4, 11], [30.4, 24.4], [-30.4, -20], [30.4, -14]].forEach(([x, y]) => m.screw(x, y, -1.45, 1.05)); }) },
      { m: mk((m) => { m.slab(roundPoly([[-19, -44], [21, -44], [21, 24], [11, 24], [11, 3], [-19, 3]], 4), -1.45, -.95, MAT.hot, { b: .2 }); for (let i = 0; i < 7; i++) for (let j = 0; j < 8; j++) m.cyl(-14 + i * 5, -39 + j * 5, .75, -.98, -.82, MAT.copper, { seg: 10, b: .06 }); }), move: (f) => [0, 0, 6 * f] },
    ] },
    { id: "board", name: "Tarjeta madre", side: 1, off: [0, 6, 46], fx: "data", cam: [.45, 46], g: [
      { m: mk((m) => { // tarjeta del procesador
        const L = roundPoly([[-33, 5], [32, 5], [32, 27.5], [-9, 27.5], [-9, 66], [-33, 66]], 2.2, 4); m.slab(L, -.5, .2, MAT.pcb, { b: .08 });
        m.box(14, 16, 14.5, 13, .2, 1.45, MAT.chip, { uv: uvCpu(14, 16), r: .8 }); m.box(-3, 15, 13, 10, .2, 1.2, MAT.chip, { uv: uvNand(-3, 15), r: .7 }); m.box(-21, 14, 9.5, 8, .2, 1.1, MAT.chip, { uv: uvPwr(-21, 14), r: .6 });
        m.box(-22, 34, 15, 12, .2, 1.3, MAT.shield, { r: 1 }); m.box(-22, 48, 13, 9, .2, 1.05, MAT.chip); [[-20, 58.5, 10], [-22, 24.5, 9], [26.5, 23, 7]].forEach(([x, y, w]) => { m.box(x, y, w, 3, .2, 1, MAT.black); m.box(x, y, w - 2, 1.1, .95, 1.08, MAT.gold, { b: .03 }); });
        for (let i = 0; i < 26; i++) { const x = -31 + (i % 13) * 4.9, y = i < 13 ? 7 : 25.6; m.box(x > 24 && i > 12 ? 5 : x, y, 1.5, .9, .2, .75, i % 3 ? MAT.gold : MAT.steelD, { r: .15, seg: 1, b: .08 }); }
        for (let i = 0; i < 9; i++) m.box(-11, 30 + i * 3.7, .9, 1.5, .2, .7, i % 2 ? MAT.gold : MAT.steelD, { r: .15, seg: 1, b: .08 });
        [[-31, 63.8], [-11.2, 63.8], [30, 7]].forEach(([x, y]) => m.screw(x, y, .2, 1));
      }), move: (f) => [0, 0, 9 * f] },
      { m: mk((m) => { // marco que une las dos tarjetas
        const o = roundPoly([[-33, 5], [32, 5], [32, 27.5], [-9, 27.5], [-9, 66], [-33, 66]], 2.2, 4), i = roundPoly([[-31.2, 6.8], [30.2, 6.8], [30.2, 25.7], [-10.8, 25.7], [-10.8, 64.2], [-31.2, 64.2]], 1.4, 4); m.ring(o, i, -1.5, -.6, MAT.gold);
      }) },
      { m: mk((m) => { // tarjeta de señal
        m.slab(roundPoly([[-33, 5], [32, 5], [32, 27.5], [-9, 27.5], [-9, 66], [-33, 66]], 2.2, 4), -2.4, -1.7, MAT.pcbD, { b: .08 }); m.box(17, 16, 12, 10.5, -1.7, -.9, MAT.chip, { uv: uvModem(17, 16) }); m.box(1, 16, 10.5, 9.5, -1.7, -.9, MAT.chip, { uv: uvWifi(1, 16) }); m.box(-22, 16, 13, 9, -1.7, -1, MAT.shield); m.box(-22, 36, 14, 14, -1.7, -1, MAT.shield); m.box(-22, 53, 12, 8, -1.7, -1, MAT.chip);
      }), move: (f) => [0, 0, -9 * f] },
    ] },
    { id: "camera", name: "Cámaras traseras", side: -1, off: [0, 14, 8], fx: "camera", cam: [-.5, -46], g: [
      { m: mk((m) => { m.slab(roundPoly([[31.5, 70.2], [31.5, 31.4], [11, 31.4], [-6.2, 41], [-6.2, 60.6], [11, 70.2]], 5, 6), -3.4, -.6, MAT.steelD, { b: .4 }); m.slab(roundPoly([[28.5, 67], [28.5, 34.6], [12, 34.6], [-3, 43], [-3, 58.6], [12, 67]], 4, 6), -.6, -.2, MAT.blackM); [[29, 51], [1, 65], [1, 37]].forEach(([x, y]) => m.screw(x, y, -.6, 1)); [[22, 33], [12, 32.6], [0, 38]].forEach(([x, y], i) => { m.band([[x, y], [x, y - 4]], 4.4, -2, -1.75, MAT.flex); m.box(x, y - 5, 6, 2.6, -2.2, -1.3, MAT.black); }); }) },
      ...lensF.map(([x, y], i) => ({ m: mk((m) => { m.cyl(x, y, 7.1, -5.4, -3.4, MAT.black); m.ring(shift(circle(7.3), x, y), shift(circle(6.2), x, y), -6.3, -5.4, MAT.steel); m.cyl(x, y, 5.4, -6, -5.3, MAT.black); m.cyl(x, y, 4.1, -6.35, -5.9, MAT.lens, { b: .2 }); m.cyl(x, y, 1.7, -6.45, -6.3, MAT.glass, { b: .1 }); }), move: (f, t) => [0, 0, -f * (4 + 2.2 * Math.sin(t * 1.6 + i * 2.1))] })),
    ] },
    { id: "lidar", name: "Flash y LiDAR", side: 1, off: [0, 0, 2], fx: "flash", cam: [-.4, -42], g: [
      { m: mk((m) => { m.box(tx, 51, 8.6, 27, -3.6, -3, MAT.flex, { r: 3, seg: 4 }); m.cyl(tx, 61.2, 3.5, -4.6, -3.6, MAT.white); m.cyl(tx, 61.2, 2.6, -5, -4.5, MAT.flash); m.cyl(tx, 41, 3.6, -4.9, -3.6, MAT.black); m.cyl(tx, 41, 2.4, -5.1, -4.85, MAT.ir); m.cyl(tx, 51, .9, -4.2, -3.6, MAT.steel, { seg: 16 }); }) },
    ] },
    { id: "taptic", name: "Vibrador", side: 1, off: [0, 0, 22], fx: "haptic", cam: [.4, 42], g: [
      { m: mk((m) => { m.ring(shift(rr(32, 11.5, 2, 4), -15, -63.2), shift(rr(30.2, 9.7, 1.4, 4), -15, -63.2), -2.4, 1.5, MAT.steel); m.box(-15, -63.2, 31, 10.6, -2.6, -2.2, MAT.steelD); [[-32.4, -60], [2.4, -59.6]].forEach(([x, y]) => { m.box(x, y, 3.6, 4, -2.4, -1.9, MAT.steel); m.screw(x, y, -1.9); }); m.box(-28, -63.2, 2, 8, -2, 1, MAT.copper); m.box(-2, -63.2, 2, 8, -2, 1, MAT.copper); }) },
      { m: mk((m) => { m.box(-15, -63.2, 19, 8, -2, 1, MAT.magnet, { r: 1, seg: 3 }); for (let i = 0; i < 4; i++) m.box(-20.5 + i * 3.7, -63.2, .8, 8.1, -1.9, 1.08, MAT.steel, { b: .05 }); }), move: (f, t) => [f * 2.6 * Math.sin(t * 46) * burst(t, .45, 1.1), 0, 0] },
      { m: mk((m) => m.box(-15, -63.2, 31.6, 11.1, 1.5, 1.95, MAT.steel, { r: 2, seg: 4, uv: uvTap(-15, -63.2) })), move: (f) => [0, 0, 9 * f] },
    ] },
    { id: "speaker", name: "Altavoz", side: -1, off: [0, 0, 22], fx: "soundDown", cam: [.4, 42], g: [
      { m: mk((m) => { m.slab(roundPoly([[6, -57.6], [32.4, -57.6], [32.4, -65], [27, -71.6], [10, -71.6], [6, -67]], 2, 4), -2.5, 1.2, MAT.blackM, { b: .4 }); m.box(18.5, -72.3, 15, 1.4, -1.4, .8, MAT.steel); [[8.2, -59.6], [30.2, -59.8]].forEach(([x, y]) => m.screw(x, y, 1.2)); }) },
      { m: mk((m) => { m.box(19, -67, 14, 5.2, 1.2, 1.6, MAT.steel, { r: 2, seg: 4 }); m.box(19, -67, 9, 2.6, 1.6, 1.85, MAT.steelD, { r: 1.2, seg: 4 }); }), move: (f, t) => [0, 0, f * .55 * Math.sin(t * 30)] },
    ] },
    { id: "usbc", name: "Puerto USB‑C", side: 1, off: [0, -14, 6], fx: "port", cam: [.55, 50], g: [
      { m: mk((m) => { m.box(0, -70.6, 13, 7, -3, 1, MAT.steelD, { r: 1, seg: 3 }); const T = axis([0, -74.2, -1], [1, 0, 0], [0, 0, 1], [0, -1, 0]); m.ring(rr(9.6, 3.6, 1.8, 6), rr(8.4, 2.5, 1.25, 6), 0, .9, MAT.steel, { T }); m.slab(rr(6.4, .7, .3, 2), -1, .6, MAT.black, { T, b: .05 }); m.box(0, -65.2, 26, 3.6, -3, -2.75, MAT.flex); m.band([[-13, -65.2], [-30, -65.2], [-34, -61], [-34, -20], [-34, 2]], 3.4, -3, -2.75, MAT.flex); m.box(-31.6, 4, 7, 4, -3.1, -2.2, MAT.black); m.box(-31.6, 4, 5, 1.6, -2.25, -2.1, MAT.gold, { b: .03 }); }) },
      { focus: 1, m: mk((m) => { const T = axis([0, -76, -1], [1, 0, 0], [0, 0, 1], [0, -1, 0]); m.slab(rr(8.2, 2.3, 1.15, 6), -.9, 6, MAT.steel, { T, b: .2 }); m.slab(rr(12, 6, 2.6, 6), 6, 24, MAT.white, { T, b: .7 }); m.slab(circle(1.9, 20), 24, 70, MAT.white, { T }); }), move: (f, t) => { const c = t % 5; return [0, -22 * (1 - f) - 16 * (1 - ease(clamp(c / 1.1))) * (c < 1.1 ? 1 : 0) - 16 * ease(clamp((c - 4.3) / .7)), 0]; } },
    ] },
    { id: "mic", name: "Micrófono", side: -1, off: [0, -14, 14], fx: "mic", cam: [.45, 46], g: [
      { m: mk((m) => { m.box(-15, -71.4, 11, 5, -2, -1.5, MAT.flex); m.box(-15, -71.4, 5.6, 4, -1.5, .1, MAT.gold, { r: .5 }); m.cyl(-15, -71.4, .7, .08, .16, MAT.black, { seg: 16, b: .02 }); m.box(-15, -73.9, 9, .7, -1.8, .2, MAT.steel); m.band([[-9.6, -71.4], [-7, -69], [-7, -66]], 2.2, -2, -1.78, MAT.flex); }) },
    ] },
    { id: "antenna", name: "Antenas de señal", side: 1, off: [0, 0, -22], fx: "signal", cam: [.5, 52], g: [
      { m: mk((m) => { // antenas superiores: 5G, Wi‑Fi, GPS y banda ultraancha
        m.band([[-32.6, 50], [-32.6, 62], [-30, 68], [-24, 71.4], [-12, 71.6], [-8, 71.6]], 2.6, -2.6, -1.8, MAT.gold); m.band([[32.6, 50], [32.6, 62], [30, 68], [24, 71.4], [19, 71.6]], 2.6, -2.6, -1.8, MAT.gold); m.box(-25, 64.6, 8, 6, -2.8, -1.9, MAT.shield); m.box(25, 66.4, 6, 4, -2.8, -1.9, MAT.pcb);
      }) },
      { m: mk((m) => { m.band([[-32.6, -48], [-32.6, -62], [-30, -68], [-24, -71.4], [-20, -71.6]], 2.6, -2.6, -1.8, MAT.gold); m.band([[32.6, -48], [32.6, -62], [30, -68], [24, -71.4], [20, -71.6]], 2.6, -2.6, -1.8, MAT.gold); m.box(33.2, 6, 1.6, 20, -2.6, .8, MAT.pcb, { r: .5 }); }) },
    ] },
    { id: "sim", name: "Bandeja SIM", side: 1, off: [-24, 0, -46], fx: "sim", cam: [.4, 38], g: [
      { m: mk((m) => { const o = shift(rr(15, 11, 1.4, 4), -26, -14); m.ring(o, shift(rr(12.6, 9, 1, 4), -26, -14), -1.6, -.8, MAT.steelD); m.box(-34.6, -14, 1.6, 15.4, -2.2, .2, MAT.body, { r: .7, seg: 4 }); m.box(-26, -14, 12.2, 8.6, -1.5, -.9, MAT.white, { r: .9 }); m.box(-26, -14, 6, 5, -.92, -.8, MAT.gold, { r: .7, b: .03 }); }), move: (f, t) => [f * 7 * (.5 + .5 * Math.sin(t * 1.5)), 0, 0] },
    ] },
    { id: "buttons", name: "Botones", side: -1, off: [20, 0, -46], fx: "press", cam: [.7, 48], g: [
      ...[[45.4, 7.5, 0], [30.4, 11.2, 1], [15.4, 11.2, 2]].map(([y, l, i]) => ({ m: mk((m) => { const T = axis([-W / 2, y, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]); m.slab(rr(3.2, l, 1.6, 5), -1.4, .5, MAT.body, { T, b: .25 }); m.slab(rr(1.6, l * .6, .6, 3), -2.6, -1.4, MAT.steel, { T }); }), pre: [-40, 0, 0], move: (f, t) => [f * 1.6 * burst(t + i * -.5, .3, 2), 0, 0] })),
      { m: mk((m) => { const T = axis([W / 2, 20, 0], [0, 0, -1], [0, 1, 0], [1, 0, 0]); m.slab(rr(3.2, 17.5, 1.6, 5), -1.4, .5, MAT.body, { T, b: .25 }); m.slab(rr(1.6, 11, .6, 3), -2.6, -1.4, MAT.steel, { T }); }), move: (f, t) => [-f * 1.6 * burst(t - 1.5, .3, 2), 0, 0] },
      { m: mk((m) => { const T = axis([W / 2, -20.5, 0], [0, 0, -1], [0, 1, 0], [1, 0, 0]); m.slab(rr(3.2, 17, 1.6, 5), -1.4, .1, MAT.steelD, { T, b: .1 }); m.slab(rr(1.8, 13, .6, 3), -2.4, -1.4, MAT.flex, { T }); }) },
    ] },
    { id: "frame", name: "Chasis de aluminio", side: -1, off: [0, 0, -46], fx: "none", cam: [.5, 50], g: [
      { m: mk((m) => {
        const o = rr(W, H, R, 14), e = rr(W - 1.6, H - 1.6, R - .8, 14), i = rr(W - 5, H - 5, R - 2.5, 14); m.side(o, -3.3, 1.6, MAT.body, I3); m.side(i, -3.3, 2.1, MAT.bodyIn, I3, -1);
        m.strip(o, e, 1.6, 2.1, (k) => { const l = Math.hypot(...o[k]); return [o[k][0] / l * .7, o[k][1] / l * .7, .7]; }, MAT.body, I3); m.strip(e, i, 2.1, 2.1, () => [0, 0, 1], MAT.bodyIn, I3);
        const e2 = rr(W - 3, H - 3, R - 1.5, 14); m.strip(o, e2, -3.3, -4.4, (k) => { const l = Math.hypot(...o[k]); return [o[k][0] / l * .6, o[k][1] / l * .6, -.8]; }, MAT.body, I3);
        // espalda: meseta de cámaras maciza y ventana para el vidrio
        m.ring(e2, shift(rr(60, 92, 7, 14), 0, -23), -4.4, -3.3, MAT.body, {}); m.slab(shift(rr(66.9, 41.6, 11.6, 14), 0, 51.7), -6.6, -4.3, MAT.body, { b: .9 });
        lensF.forEach(([x, y]) => { m.cyl(x, y, 7.6, -3.35, -3.2, MAT.black, { b: .02 }); m.cyl(x, y, 7.6, -6.7, -6.5, MAT.black, { b: .02 }); }); [61.2, 41].forEach((y) => { m.cyl(tx, y, 3.6, -3.35, -3.2, MAT.black, { b: .02 }); m.cyl(tx, y, 3.6, -6.7, -6.5, MAT.black, { b: .02 }); });
        // líneas de antena y postes de tornillo
        [[59, 0], [-59, 0]].forEach(([y]) => [-1, 1].forEach((s) => m.box(s * (W / 2 - 1.2), y, 2.5, 1.1, -3.4, 2.16, MAT.steelD, { r: .1, seg: 1, b: .02 }))); [[-31, 30], [31, 29], [-31, -56], [31, -56], [-31, 12], [31, -14]].forEach(([x, y]) => { m.cyl(x, y, 1.7, -3.3, -1.6, MAT.bodyIn, { seg: 18 }); m.cyl(x, y, .7, -1.62, -1.5, MAT.black, { seg: 12, b: .02 }); });
      }) },
    ] },
    { id: "coil", name: "Carga inalámbrica", side: 1, off: [0, 0, -92], fx: "coil", cam: [.5, 50], g: [
      { m: mk((m) => { m.cyl(0, -20, 23, -3.5, -3.2, MAT.blackM, { seg: 56 }); for (let i = 0; i < 9; i++) m.ring(shift(circle(20.6 - i * 1.25, 64), 0, -20), shift(circle(19.8 - i * 1.25, 64), 0, -20), -3.2, -2.75, MAT.copper); m.band([[-3, 2], [-3, 14], [-10, 20]], 5, -3.4, -3.2, MAT.flex); }) },
      { m: mk((m) => { for (let i = 0; i < 18; i++) { const a0 = (i / 18) * Math.PI * 2 + .03, a1 = ((i + 1) / 18) * Math.PI * 2 - .03, o = [], n = []; for (let j = 0; j <= 4; j++) { const a = a0 + (a1 - a0) * j / 4 + Math.PI / 2; o.push([27.5 * Math.cos(a), -20 + 27.5 * Math.sin(a)]); n.push([24.6 * Math.cos(a), -20 + 24.6 * Math.sin(a)]); } m.slab([...o, ...n.reverse()], -3.5, -2.9, MAT.magnet, { b: .1 }); } m.box(0, -55, 5, 9, -3.5, -2.9, MAT.magnet); }), move: (f) => [0, 0, -5 * f] },
    ] },
    { id: "back", name: "Tapa trasera", side: -1, off: [0, 0, -120], fx: "sweep", cam: [-.5, -44], g: [
      { m: mk((m) => m.slab(shift(rr(64.8, 96.6, 8.6, 14), 0, -23), -5, -4.3, MAT.backGlass, { b: .3 })) },
      { m: mk((m) => m.ring(shift(rr(63, 95, 8, 14), 0, -23), shift(rr(58, 90, 6, 14), 0, -23), -4.2, -3.9, MAT.rubber)), move: (f) => [0, 0, 7 * f] },
    ] },
  ];
  PARTS.forEach((p) => {
    const all = p.g.filter((g) => !g.focus), pr = (g) => g.pre || [0, 0, 0];
    p.lo = [0, 1, 2].map((k) => Math.min(...all.map((g) => g.m.lo[k]))); p.hi = [0, 1, 2].map((k) => Math.max(...all.map((g) => g.m.hi[k])));
    p.mid = p.lo.map((v, k) => (v + p.hi[k]) / 2); p.size = Math.max(16, Math.hypot(p.hi[0] - p.lo[0], p.hi[1] - p.lo[1]));
    if (p.id === "buttons") p.mid = [-20, 14, 0], p.anchor = [W / 2, 20, 0], p.size = 104;
    p.anchor = p.anchor || { frame: [-W / 2, -30, 0], seal: [-33.5, -40, 2.5], antenna: [32.6, 8, 0], usbc: [4, -74, -1], thermal: [-30, -48, -1.4], coil: [26, -20, -3], camera: [26, 50, -1], faceid: [-14, 59.6, 1], board: [30, 14, 0], screen: [33, 20, 4], battery: [-29, -40, 2], back: [-31, -40, -4] }[p.id] || p.mid;
    p.pre = pr;
  });
  const byId = Object.fromEntries(PARTS.map((p) => [p.id, p]));

  // ---------------------------------------------------------
  // 4. SHADERS
  // ---------------------------------------------------------
  const VS = `#version 300 es
  in vec3 aP; in vec3 aN; in vec3 aC; in vec3 aM; in vec2 aU; uniform mat4 uVP; uniform mat3 uR; uniform vec3 uO; uniform vec3 uT; uniform vec2 uZ;
  out vec3 vN; out vec3 vW; out vec3 vC; out vec3 vM; out vec2 vU; out vec3 vO;
  void main(){ vO=aP; vec3 q=vec3(aP.xy,uZ.x+(aP.z-uZ.x)*uZ.y); vec3 w=uR*(q+uO-uT); vW=w; vN=uR*aN; vC=aC; vM=aM; vU=aU; gl_Position=uVP*vec4(w,1.); }`;
  const FS = `#version 300 es
  precision highp float; in vec3 vN; in vec3 vW; in vec3 vC; in vec3 vM; in vec2 vU; in vec3 vO; out vec4 o;
  uniform vec3 uCam; uniform float uA; uniform float uF; uniform float uTime; uniform float uLevel; uniform float uHover; uniform sampler2D uTex;
  float box(vec3 d, vec3 c, vec2 h, float b){ c=normalize(c); vec3 u=normalize(cross(vec3(.01,1.,.02),c)), v=cross(c,u); float t=dot(d,c); vec2 p=vec2(dot(d,u),dot(d,v))/max(t,.05), e=smoothstep(h+b,h-b,abs(p)); return e.x*e.y*smoothstep(0.,.3,t)*(h.x/(h.x+b*.5))*(h.y/(h.y+b*.5)); }
  vec3 env(vec3 d, float r){ float b=.03+r; vec3 c=mix(vec3(.17,.17,.20),vec3(.66,.68,.76),smoothstep(-.7-r,.9+r,d.y));
    c+=vec3(1.,.98,.95)*2.4*box(d,vec3(-.5,1.,.7),vec2(.55,.35),b); c+=vec3(.90,.94,1.)*1.9*box(d,vec3(1.,.35,.3),vec2(.2,1.),b); c+=vec3(.86,.84,1.)*1.5*box(d,vec3(-1.,.2,.2),vec2(.2,1.),b); c+=vec3(1.)*.9*box(d,vec3(.1,.2,1.),vec2(.7,.25),b); return c; }
  void main(){
    vec3 V=normalize(uCam-vW), N=normalize(vN); if(dot(N,V)<0.) N=-N;
    vec3 base=vC; float metal=vM.x, rough=vM.y; int kind=int(vM.z+.5); vec3 glow=vec3(0.);
    if(vU.x>=0.){ vec4 t=texture(uTex,vU); vec3 c=pow(t.rgb/max(t.a,.001),vec3(2.2)); if(kind==2) glow=c*(.92+.25*uF*smoothstep(.10,.0,abs(fract(uTime*.22)*1.5-.25-(vO.y/150.+.5)))); else base=mix(base,c,t.a); }
    if(kind==1){ float l=(vO.y+53.)/64., on=smoothstep(uLevel+.012,uLevel-.012,l)*uF*step(.5,vN.z*0.+1.); vec3 g=mix(vec3(.02,.42,.22),vec3(.08,.62,.95),clamp(l,0.,1.)); base=mix(base,g*(.75+.25*sin(l*40.-uTime*6.)),on*.8); glow+=g*on*.12+vec3(.5,1.,.8)*uF*smoothstep(.02,.0,abs(l-uLevel))*.6; }
    if(kind==3) glow+=vec3(1.,.93,.72)*uF*pow(max(0.,sin(uTime*2.4)),12.)*1.6;
    vec3 Rf=reflect(-V,N); float nv=max(dot(N,V),0.), fr=pow(1.-nv,5.);
    float dif=.46+.42*max(0.,dot(N,normalize(vec3(-.4,.8,.5))))+.16*max(0.,N.z)+.10*max(0.,dot(N,vec3(.9,.2,.2)));
    vec3 e=env(Rf,rough), col;
    if(metal>.5) col=(e*.82+dif*.30)*(base+(1.-base)*fr*.6); else { float F=mix(.045,1.,fr*(rough>.3?.35:.85)); col=base*dif*(1.-F)+e*F; }
    if(kind==2) col=glow+e*(.010+.6*fr); else col+=glow;
    col+=vec3(.16,.13,.42)*uHover*(.35+fr);
    col=mix(col,1.-.28*exp(-(col-.72)/.28),step(.72,col)); col=pow(clamp(col,0.,1.),vec3(1./2.2)); o=vec4(col*uA,uA); }`;
  // efectos: aros, puntos y haces de luz
  const VX = `#version 300 es
  in vec3 aP; in vec2 aU; in vec4 aC; in float aK; uniform mat4 uVP; uniform mat3 uR; uniform vec3 uT; out vec2 vU; out vec4 vC; flat out int vK; void main(){ vU=aU; vC=aC; vK=int(aK+.5); gl_Position=uVP*vec4(uR*(aP-uT),1.); }`;
  const FX = `#version 300 es
  precision highp float; in vec2 vU; in vec4 vC; flat in int vK; out vec4 o;
  void main(){ float r=length(vU), a; if(vK==0) a=smoothstep(.10,.0,abs(r-.88)); else if(vK==1) a=smoothstep(1.,.35,r); else if(vK==2) a=(1.-vU.y)*.5*smoothstep(1.,.3,abs(vU.x)); else a=smoothstep(.10,.0,abs(r-.88))*smoothstep(.55,.75,vU.y/max(r,.01)); a*=vC.a; o=vec4(vC.rgb*a,a); }`;

  // ---------------------------------------------------------
  // 5. VISOR
  // ---------------------------------------------------------
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let w = 0; w < 4; w++) for (let k = 0; k < 4; k++) r[c * 4 + w] += a[k * 4 + w] * b[c * 4 + k]; return r; };
  const VIO = [.48, .38, 1], BLU = [.24, .55, 1], GRN = [.12, .75, .48], ORG = [1, .5, .2], CYA = [.2, .75, .95];
  const NEAR = .76;      // qué tan juntas quedan las capas
  const THICK = 2.1;     // al desarmar se exagera el grosor para que cada capa se distinga
  const TILT = -.98, SPIN = -.52; // vista general: equipo acostado, visto desde arriba

  class View {
    /** opts: solo, image, onPick(id|null), onFrame(view), lift (0–1: cuánto sube la pieza elegida para dejar sitio a la ficha) */
    constructor(canvas, opts = {}) {
      this.c = canvas; this.o = opts; this.sel = null; this.hover = null; this.t0 = null; this.time = 0; this.focusT = 0; this.on = true;
      const gl = this.gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true }); if (!gl) throw new Error("sin WebGL2");
      this.P = this.prog(VS, FS); this.X = this.prog(VX, FX); gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
      this.vaos = {}; this.a = {}; this.fo = {}; PARTS.forEach((p) => { this.a[p.id] = opts.solo ? 0 : 1; this.fo[p.id] = 0; });
      this.xb = gl.createBuffer(); this.xv = gl.createVertexArray(); gl.bindVertexArray(this.xv); gl.bindBuffer(gl.ARRAY_BUFFER, this.xb);
      [["aP", 3, 0], ["aU", 2, 12], ["aC", 4, 20], ["aK", 1, 36]].forEach(([n, s, f]) => { const l = gl.getAttribLocation(this.X.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 40, f); });
      this.s = opts.solo ? { tilt: -.8, spin: -.5, vh: 200, x: 0, y: 0, z: 0, e: 1 } : { tilt: -.12, spin: 0, vh: 240, x: 0, y: 0, z: 0, e: 0 };
      this.drag = [0, 0]; this.atlas();
      this.io = new IntersectionObserver(([x]) => { this.on = x.isIntersecting; this.kick(); }, { threshold: .05 }); this.io.observe(canvas);
      this.ro = new ResizeObserver(() => this.kick()); this.ro.observe(canvas);
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.dead = true; opts.onLost?.(); });
      this.bind(); this.kick();
    }
    prog(v, f) {
      const gl = this.gl, sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u };
    }
    atlas() {
      const gl = this.gl, c = document.createElement("canvas"); c.width = c.height = AT; const g = c.getContext("2d"), tex = gl.createTexture();
      const put = () => { if (this.dead) return; gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); this.kick(); };
      const paint = () => decals.forEach((d) => { g.clearRect(...d.r); g.save(); g.translate(d.r[0], d.r[1]); g.scale(d.k, d.k); d.draw(g, d.w, d.h); g.restore(); });
      const gr = g.createLinearGradient(0, 0, SCR[2], SCR[3]); gr.addColorStop(0, "#2b3f8f"); gr.addColorStop(1, "#0a0f26"); g.fillStyle = gr; g.fillRect(...SCR); paint(); put();
      document.fonts?.ready.then(() => { paint(); put(); });
      if (this.o.image) { const i = new Image(); i.onload = () => { try { g.drawImage(i, ...SCR); put(); } catch { /* sin foto queda el degradado */ } }; i.src = this.o.image; }
    }
    vao(g) {
      if (g.vaoFor?.get(this)) return g.vaoFor.get(this); const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.m.v), gl.STATIC_DRAW);
      [["aP", 3, 0], ["aN", 3, 12], ["aC", 3, 24], ["aM", 3, 36], ["aU", 2, 48]].forEach(([n, s, f]) => { const l = gl.getAttribLocation(this.P.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 56, f); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.m.i), gl.STATIC_DRAW);
      (g.vaoFor = g.vaoFor || new WeakMap()).set(this, v); return v;
    }
    bind() {
      const c = this.c; let p = null; c.style.touchAction = "pan-y"; c.style.cursor = "grab";
      c.addEventListener("pointerdown", (e) => { p = [e.clientX, e.clientY, 0]; c.setPointerCapture(e.pointerId); });
      c.addEventListener("pointermove", (e) => {
        if (!p) { if (e.pointerType === "mouse" && !this.o.solo) { const h = this.pick(e); if (h !== this.hover) { this.hover = h; c.style.cursor = h ? "pointer" : "grab"; this.kick(); } } return; }
        const dx = e.clientX - p[0], dy = e.clientY - p[1]; p = [e.clientX, e.clientY, p[2] + Math.abs(dx) + Math.abs(dy)]; this.drag[0] += dx * .009; this.drag[1] = clamp(this.drag[1] + dy * .006, -.55, .75); this.kick();
      });
      const up = (e) => { if (p && p[2] < 7 && e.type === "pointerup" && !this.o.solo) this.o.onPick?.(this.pick(e)); p = null; };
      c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up); c.addEventListener("pointerleave", () => { if (this.hover) { this.hover = null; this.kick(); } });
    }
    select(id) { if (id === this.sel) return; this.sel = id && byId[id] ? id : null; this.time0 = this.time; this.drag = [0, 0]; this.kick(); }
    /** 0 = armado, 1 = desarmado */
    open(v = 1) { this.want = v; this.kick(); }
    // desplazamiento de una malla: despiece + movimiento propio
    offset(p, g) {
      const e = this.s.e, k = this.o.solo ? 0 : ease(clamp(e * 1.5 - (1 - Math.abs(p.off[2]) / 152) * .5)), f = this.fo[p.id], m = g.move && f > .001 ? g.move(f, this.time - (this.time0 || 0)) : [0, 0, 0], q = g.pre || [0, 0, 0];
      return [0, 1, 2].map((i) => (p.off[i] * (i === 2 ? NEAR : 1) + q[i]) * k + m[i]);
    }
    thick() { return 1 + (THICK - 1) * (this.o.solo ? .5 : ease(clamp(this.s.e * 1.4 - .4))); }
    goal() {
      const p = this.sel && byId[this.sel], asp = this.c.clientWidth / Math.max(1, this.c.clientHeight), e = this.want ?? 1;
      if (!p) return { tilt: e ? TILT : -.12, spin: e ? SPIN : -.25, vh: (e ? Math.max(322, 236 / asp) : Math.max(215, 130 / asp)), x: 0, y: 0, z: e ? 6 : 0, e };
      const back = p.cam[1] < 0, k = this.o.solo ? 0 : 1, vh = Math.max(p.size * (this.o.solo ? 1.25 : 1.5), p.size * 1.3 / asp) + 14;
      return { tilt: back ? -2.25 : -.86, spin: back ? .35 : -.45, vh, x: p.mid[0] + p.off[0] * k, y: p.mid[1] + p.off[1] * k + (p.id === "usbc" ? -14 : 0), z: p.mid[2] + p.off[2] * NEAR * k, e: 1, lift: this.o.solo ? 0 : this.o.lift || 0 };
    }
    kick() { if (this.raf || this.dead) return; this.last = 0; this.raf = requestAnimationFrame((t) => this.tick(t)); }
    tick(now) {
      this.raf = 0; if (!this.on || this.dead || !this.c.isConnected) return; const quiet = calm(), dt = Math.min(.05, this.last ? (now - this.last) / 1000 : .016); this.last = now; if (!quiet) this.time += dt; else this.time = (this.time0 || 0) + .42;
      const g = this.goal(), s = this.s, k = quiet ? 1 : 1 - Math.exp(-dt * 4.2), sway = quiet || this.sel ? 0 : Math.sin(this.time * .35) * .16; let mv = 0;
      s.lift = s.lift || 0; g.lift = g.lift || 0;
      for (const q in g) { const want = q === "spin" ? g.spin + this.drag[0] + sway : q === "tilt" ? g.tilt + this.drag[1] : g[q], d = want - s[q]; if (q === "e") s.e = quiet ? want : clamp(s.e + Math.sign(d) * Math.min(Math.abs(d), dt / 2.1)); else s[q] += d * k; mv += Math.abs(d) * (q === "vh" || q.length === 1 ? .01 : 1); }
      PARTS.forEach((p) => { const on = this.sel === p.id, a = this.sel ? (on ? 1 : this.o.solo ? 0 : .045) : this.o.solo ? 0 : 1, f = on ? 1 : 0; this.a[p.id] += (a - this.a[p.id]) * (quiet ? 1 : 1 - Math.exp(-dt * 7)); this.fo[p.id] += (f - this.fo[p.id]) * (quiet ? 1 : 1 - Math.exp(-dt * 5)); mv += Math.abs(a - this.a[p.id]) + Math.abs(f - this.fo[p.id]); });
      this.draw(); this.o.onFrame?.(this); if (!quiet || mv > .002) this.raf = requestAnimationFrame((t) => this.tick(t));
    }
    camera() {
      const s = this.s, w = this.c.width, h = this.c.height, fov = .42, f = 1 / Math.tan(fov / 2), dist = s.vh / 2 * f, n = dist * .25, r = dist * 3, asp = w / h, ct = Math.cos(s.tilt), st = Math.sin(s.tilt), cs = Math.cos(s.spin), ss = Math.sin(s.spin);
      this.dist = dist; this.R = new Float32Array([cs, ct * ss, st * ss, -ss, ct * cs, st * cs, 0, -st, ct]); this.T = [s.x, s.y, s.z]; const up = (s.lift || 0) * s.vh / 2;
      const P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]), Vw = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, up, -dist, 1]); this.VP = mul(P, Vw); this.cam = [0, -up, dist];
    }
    draw() {
      const gl = this.gl, c = this.c, dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(c.clientWidth * dpr), h = Math.round(c.clientHeight * dpr); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      this.camera(); gl.viewport(0, 0, w, h); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const u = this.P.u, t = this.time - (this.time0 || 0); gl.useProgram(this.P.p); gl.uniformMatrix4fv(u.uVP, false, this.VP); gl.uniformMatrix3fv(u.uR, false, this.R); gl.uniform3f(u.uT, ...this.T); gl.uniform3f(u.uCam, ...this.cam); gl.uniform1f(u.uTime, t);
      const cyc = t % 5.5; gl.uniform1f(u.uLevel, .08 + .92 * ease(clamp(cyc / 4.2)));
      // primero lo opaco; luego lo atenuado, del fondo hacia el frente
      const list = PARTS.filter((p) => this.a[p.id] > .012).sort((a, b) => { const A = this.a[a.id] > .98, B = this.a[b.id] > .98; return A !== B ? (A ? -1 : 1) : (a.off[2] - b.off[2]) * Math.sign(this.R[8] || 1); });
      list.forEach((p) => { const A = this.a[p.id], f = this.fo[p.id]; gl.depthMask(A > .5); gl.uniform1f(u.uA, A); gl.uniform1f(u.uF, f); gl.uniform2f(u.uZ, p.mid[2], this.thick()); gl.uniform1f(u.uHover, this.hover === p.id && !this.sel ? 1 : 0);
        p.g.forEach((g) => { if (g.focus && f < .02) return; if (g.focus) gl.uniform1f(u.uA, A * f); gl.uniform3f(u.uO, ...this.offset(p, g)); gl.bindVertexArray(this.vao(g)); gl.drawElements(gl.TRIANGLES, g.m.i.length, gl.UNSIGNED_INT, 0); }); });
      const p = this.sel && byId[this.sel]; if (p && this.fo[p.id] > .2) this.effects(p, t, this.fo[p.id]);
    }
    // ---- efecto propio de cada pieza ----
    effects(p, t, f) {
      const q = [], o = this.offset(p, { }), zs = this.thick(), O = (x, y, z) => [x + o[0], y + o[1], (Math.abs(z - p.mid[2]) < 8 ? p.mid[2] + (z - p.mid[2]) * zs : z + (zs - 1) * 5 * Math.sign(z - p.mid[2])) + o[2]], X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
      const quad = (c, a, b, r, col, al, k) => { const C = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; C.forEach(([i, j]) => q.push(...[0, 1, 2].map((n) => c[n] + (a[n] * i + b[n] * j) * r), i, j, ...col, al * f, k)); };
      const Rt = this.R, bx = [Rt[0], Rt[3], Rt[6]], by = [Rt[1], Rt[4], Rt[7]]; // hacia el que mira
      const dot = (c, r, col, al) => quad(c, bx, by, r, col, al, 1);
      const rings = (c, a, b, r0, r1, dir, len, col, n = 4, sp = .45, k = 0, rev = 0) => { for (let i = 0; i < n; i++) { let u = (t * sp + i / n) % 1; const al = Math.sin(u * Math.PI) * .8; if (rev) u = 1 - u; quad(c.map((v, j) => v + dir[j] * len * u), a, b, r0 + (r1 - r0) * u, col, al, k); } };
      const beam = (c, a, dir, w, len, col, al) => { const m = c.map((v, i) => v + dir[i] * len / 2); [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]].forEach(([i, j]) => { const s = w * (j > 0 ? 1 : .28); q.push(...[0, 1, 2].map((n) => m[n] + a[n] * i * s + dir[n] * j * len / 2), i, j, ...col, al * f, 2); }); };
      const flow = (pts, n, col, r = .9, sp = .3) => { const L = pts.slice(1).map((b, i) => Math.hypot(...b.map((v, k) => v - pts[i][k]))), S = L.reduce((a, b) => a + b); for (let i = 0; i < n; i++) { let d = ((t * sp + i / n) % 1) * S, j = 0; while (j < L.length - 1 && d > L[j]) d -= L[j++]; dot(pts[j].map((v, k) => v + (pts[j + 1][k] - v) * d / L[j]), r, col, .95); } };
      ({
        screen: () => { const c = Math.floor(t / 1.4) % 3, u = (t / 1.4) % 1, s = [[-14, 22], [16, -8], [-6, -42]][c]; [0, .22].forEach((d) => { const v = clamp(u - d); quad(O(...s, 16), X, Y, 2 + 15 * v, VIO, (1 - v) * (v > 0 ? .9 : 0), 0); }); dot(O(...s, 16.2), 3.4, [.9, .92, 1], (1 - u) * .8); },
        water: () => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, u = (t * .55 + i * .37) % 1, s = 1 + .30 * Math.abs(1 - u * 2), x = Math.cos(a) * 37 * s, y = Math.sin(a) * 76 * s; dot(O(x, y, 2.6 + 4 * Math.sin(u * Math.PI)), 1.7, CYA, .95); } },
        soundUp: () => rings(O(3, 73, 1), X, Z, 4, 17, Y, 26, VIO), soundDown: () => rings(O(18.5, -73, -.3), X, Z, 5, 20, [0, -1, 0], 32, VIO),
        mic: () => { rings(O(-15, -74.4, -.8), X, Z, 2, 14, [0, -1, 0], 28, BLU, 4, .5, 0, 1); dot(O(-15, -71.4, .4), 1.6 + Math.sin(t * 9) * .5, GRN, .9); },
        faceid: () => { const S = O(-3.4, 59.6, 1.6); beam(S, bx, Z, 15, 30, [.75, .25, .4], .28); for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = Math.sqrt(i / 90), x = r * Math.cos(a), y = r * Math.sin(a), on = .35 + .65 * Math.pow(.5 + .5 * Math.sin(t * 3 - r * 6), 2); dot([S[0] + x * 13, S[1] + y * 17, S[2] + 32 - r * r * 9], .55, [.85, .2, .4], on); } },
        charge: () => { flow([O(-11, 20, 1.2), O(-13, 19, .8), O(-17, 15, .8), O(-17, 9, 1)], 4, GRN, 1.1, .8); },
        heat: () => { for (let i = 0; i < 44; i++) { const u = (t * .24 + i * .618) % 1, a = i * 2.4, x = 15 * (1 - u) + (Math.cos(a) * 17 + 1) * u, y = 17 * (1 - u) + (-21 + Math.sin(a) * 21) * u, h = 1 - u; dot(O(x, y, 13 + 1.6 * Math.sin(u * 3.1)), 1.25, [.25 + .75 * h, .45 + .05 * h, 1 - .8 * h], Math.sin(u * Math.PI) * .9); } dot(O(15, 18, 13), 7 + Math.sin(t * 4), ORG, .55); },
        data: () => { const z = 12.5; flow([O(14, 16, z), O(-3, 15, z), O(-21, 14, z), O(-22, 34, z), O(-22, 58, z)], 9, CYA, 1.05, .22); flow([O(-3, 15, z), O(14, 16, z), O(26.5, 23, z)], 4, GRN, 1, .4); const y = O(17, 16, -9.6); rings(y, X, Y, 6, 12, Z, 0, VIO, 2, .6); },
        camera: () => lensF.forEach(([x, y], i) => { const m = 4 + 2.2 * Math.sin(t * 1.6 + i * 2.1), S = O(x, y, -6.6 - m); beam(S, bx, [0, 0, -1], 13, 26, [[.35, .5, 1], [.55, .4, 1], [.25, .75, 1]][i], .5); rings(S, X, Y, 3, 11, [0, 0, -1], 20, BLU, 2, .4, 0, 1); }),
        flash: () => { const k = Math.pow(Math.max(0, Math.sin(t * 2.4)), 12); beam(O(tx, 61.2, -5), bx, [0, 0, -1], 14, 22, [1, .86, .45], .2 + k * .8); dot(O(tx, 61.2, -5.4), 3 + 6 * k, [1, .9, .6], k); for (let i = 0; i < 36; i++) { const x = i % 6 - 2.5, y = Math.floor(i / 6) - 2.5, u = (t * .5 + (Math.abs(x) + Math.abs(y)) * .05) % 1; dot(O(tx + x * 3 * u, 41 + y * 3 * u, -5 - 20 * u), .6, VIO, Math.sin(u * Math.PI)); } },
        haptic: () => { const b = burst(t, .45, 1.1); [-1, 1].forEach((s) => { for (let i = 0; i < 3; i++) quad(O(-15 + s * (20 + i * 4.5), -63.2, 0), [0, 1, 0], [s, 0, 0], 7 + i * 2, VIO, b * (.95 - i * .22), 3); }); },
        port: () => { const c = t % 5; if (c > 1.1 && c < 4.3) flow([O(0, -100, -1), O(0, -76, -1), O(0, -66, -2), O(-30, -65, -2), O(-34, -60, -2), O(-34, 2, -2)], 12, GRN, 1.15, .3); },
        signal: () => { [[-24, 71.6, 0, 1], [26, 71.6, 0, 1], [-24, -71.6, 0, -1], [26, -71.6, 0, -1]].forEach(([x, y, , s], n) => { for (let i = 0; i < 3; i++) { const u = (t * .6 + i / 3 + n * .13) % 1; quad(O(x, y, -2), X, [0, s, 0], 4 + 20 * u, n % 2 ? BLU : VIO, Math.sin(u * Math.PI) * .9, 3); } }); rings(O(34, 6, -1), Y, Z, 4, 13, X, 14, CYA, 3, .5); },
        coil: () => { rings(O(0, -20, -4), X, Y, 9, 27, [0, 0, 1], 24, VIO, 4, .35); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * 1.6; dot(O(Math.cos(a) * 15, -20 + Math.sin(a) * 15, -2.2), 1.3, ORG, .85); } },
        sweep: () => { const u = (t * .35) % 1; beam(O(-34 + 68 * u, -70, -5.4), X, Y, 7, 96, [.75, .82, 1], .5 * Math.sin(u * Math.PI)); },
        press: () => { [[-W / 2 - 40, 45.4], [-W / 2 - 40, 30.4], [-W / 2 - 40, 15.4]].forEach(([x, y], i) => { const b = burst(t - i * .5, .3, 2); quad(O(x - 1, y, 0), Y, Z, 5 + 5 * b, VIO, b, 0); }); const b = burst(t - 1.5, .3, 2); quad(O(W / 2 + 1, 20, 0), Y, Z, 6 + 6 * b, VIO, b, 0); },
        sim: () => dot(O(-26 + 7 * (.5 + .5 * Math.sin(t * 1.5)), -14, -.6), 3 + Math.sin(t * 5) * .6, GRN, .5),
      }[p.fx] || (() => {}))();
      if (!q.length) return; const gl = this.gl, u = this.X.u; gl.useProgram(this.X.p); gl.uniformMatrix4fv(u.uVP, false, this.VP); gl.uniformMatrix3fv(u.uR, false, this.R); gl.uniform3f(u.uT, ...this.T);
      gl.depthMask(false); gl.bindVertexArray(this.xv); gl.bindBuffer(gl.ARRAY_BUFFER, this.xb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, q.length / 10); gl.depthMask(true);
    }
    /** punto de una pieza → píxeles CSS dentro del lienzo */
    anchor(id) {
      const p = byId[id], o = this.offset(p, {}), a = p.anchor.map((v, i) => v + o[i] - this.T[i]), Rt = this.R, w = [0, 1, 2].map((i) => Rt[i] * a[0] + Rt[3 + i] * a[1] + Rt[6 + i] * a[2]), v = this.VP, q = v[11] * w[2] + v[15];
      return { x: ((v[0] * w[0] / q) + 1) / 2 * this.c.clientWidth, y: (1 - (v[5] * w[1] + v[13]) / q) / 2 * this.c.clientHeight };
    }
    pick(e) { // rayo contra la caja de cada malla
      const b = this.c.getBoundingClientRect(), v = this.VP, nx = (e.clientX - b.left) / b.width * 2 - 1, ny = 1 - (e.clientY - b.top) / b.height * 2, Rt = this.R; if (!v) return null;
      const d = [nx / v[0], ny / v[5], -1], o = [this.cam[0], this.cam[1], this.cam[2]], inv = (a) => [0, 1, 2].map((i) => Rt[i * 3] * a[0] + Rt[i * 3 + 1] * a[1] + Rt[i * 3 + 2] * a[2]), D = inv(d), S = inv(o).map((x, i) => x + this.T[i]); let best = null, bt = 1e9;
      PARTS.forEach((p) => { if (this.sel && p.id !== this.sel) return; p.g.forEach((g) => { if (g.focus) return; const off = this.offset(p, g), pad = Math.max(0, 5 - p.size / 12); let t0 = 0, t1 = 1e9; for (let i = 0; i < 3; i++) { const a = (g.m.lo[i] + off[i] - pad - S[i]) / D[i], c = (g.m.hi[i] + off[i] + pad - S[i]) / D[i]; t0 = Math.max(t0, Math.min(a, c)); t1 = Math.min(t1, Math.max(a, c)); } if (t0 <= t1 && t0 < bt) { bt = t0; best = p.id; } }); });
      return best;
    }
  }

  window.DESPIECE = { PARTS: PARTS.map(({ id, name, side }) => ({ id, name, side })), view: (c, o) => new View(c, o) };
})();
