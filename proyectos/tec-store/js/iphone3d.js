// =========================================================
// MODELOS 3D DE IPHONE — geometría, materiales y luz propios (WebGL2, sin librerías)
// No usa fotos ni renders de Apple: cada equipo se construye con sus medidas reales
// y con el material de su generación (aluminio, acero, titanio, vidrio brillante o mate).
//
//   IPHONE3D.supported()                         → ¿el navegador puede dibujarlos?
//   IPHONE3D.view(canvas)                        → visor en vivo (ver clase View)
//   IPHONE3D.still(m, { color, view, h })        → canvas con la imagen fija
//   IPHONE3D.size(m)                             → medidas [ancho, alto, grosor] en mm
// =========================================================
(function () {
  // ---------------------------------------------------------
  // 1. FICHA DE CADA MODELO
  // ---------------------------------------------------------
  // mm: ancho, alto, grosor · bz: borde negro + marco hasta la imagen
  const SIZE = {
    "13-mini": [64.2, 131.5, 7.65, 3.3], "13": [71.5, 146.7, 7.65, 3.45], "13-pro": [71.5, 146.7, 7.65, 3.45], "13-pro-max": [78.1, 160.8, 7.65, 3.45],
    "14": [71.5, 146.7, 7.8, 3.45], "14-plus": [78.1, 160.8, 7.8, 3.45], "14-pro": [71.5, 147.5, 7.85, 3.2], "14-pro-max": [77.6, 160.7, 7.85, 3.2],
    "15": [71.6, 147.6, 7.8, 3.25], "15-plus": [77.8, 160.9, 7.8, 3.25], "15-pro": [70.6, 146.6, 8.25, 2.75], "15-pro-max": [76.7, 159.9, 8.25, 2.75],
    "16": [71.6, 147.6, 7.8, 3.25], "16-plus": [77.8, 160.9, 7.8, 3.25], "16-pro": [71.5, 149.6, 8.25, 2.45], "16-pro-max": [77.6, 163, 8.25, 2.4],
    "17": [71.5, 149.6, 7.95, 2.45], "17-air": [74.7, 156.2, 5.64, 2.55], "17-pro": [71.9, 150, 8.75, 2.6], "17-pro-max": [78, 163.4, 8.75, 2.55],
    "18-pro": [71.9, 150, 8.75, 2.6], "18-pro-max": [78, 163.4, 8.75, 2.55],
    "duo": [84.1, 117.8, 11.3, 2.6], // cerrado; abierto mide 164,6 × 117,8 × 5,2
  };

  // Acabados: [metálico, rugosidad, brillo del barniz/vidrio, grano]
  const FIN = {
    alu:      [1, .36, 0, .5],    // aluminio anodizado mate
    aluPro:   [1, .43, 0, 1],     // aluminio forjado en una pieza (17 Pro y 18 Pro)
    steel:    [1, .07, 0, 0],     // acero inoxidable pulido (13 Pro y 14 Pro)
    tiBrush:  [1, .30, 0, 2],     // titanio cepillado (15 Pro)
    tiBlast:  [1, .34, 0, .8],    // titanio microgranallado (16 Pro)
    tiMirror: [1, .06, 0, 0],     // titanio pulido espejo (iPhone Air)
    gloss:    [0, .03, 1, 0],     // vidrio brillante
    satin:    [0, .30, .8, .25],  // vidrio satinado
    matte:    [0, .46, .7, .45],  // vidrio mate texturizado
  };

  // Medidas de cámara en mm desde la esquina superior izquierda (vista trasera)
  // bump: [x, y, ancho, alto, radio, altura] · lens: [x, y, radio] · ring: cuánto sobresale el aro
  const DESIGN = {
    n13: { frame: "alu", back: "gloss", bump: "satin", tone: -.16, R: 11, edge: .5, notch: 1,
      b: [2.9, 2.9, 29.4, 29.4, 8.4, 1.5], lens: [[11.6, 11.4, 6.6], [24, 23.8, 6.6]], ring: 1, flash: [25.2, 9.6, 2.7], mic: [10.3, 25.2, .9] },
    n14: { frame: "alu", back: "gloss", bump: "satin", tone: -.14, R: 11, edge: .5, notch: 1,
      b: [2.7, 2.7, 31, 31, 8.8, 1.6], lens: [[12, 11.9, 7.1], [24.9, 24.8, 7.1]], ring: 1.1, flash: [26.3, 9.9, 2.7], mic: [10.6, 26.4, .9] },
    di15: { frame: "alu", back: "matte", bump: "satin", tone: .3, R: 11.8, edge: 1.5,
      b: [2.8, 2.8, 31, 31, 9, 1.6], lens: [[12, 11.9, 7.1], [24.9, 24.8, 7.1]], ring: 1.1, flash: [26.3, 9.9, 2.7], mic: [10.6, 26.4, .9] },
    di16: { frame: "alu", back: "matte", bump: "satin", tone: .95, R: 11.8, edge: 1.5, cc: 1, action: 1,
      b: [3.6, 3.2, 20.2, 37.6, 10.1, 1.8], lens: [[13.7, 13.4, 7.5], [13.7, 30.6, 7.5]], ring: 1.3, flash: [30.5, 22, 2.8], mic: [21.4, 22, .55] },
    di17: { frame: "alu", back: "matte", bump: "satin", tone: .5, R: 12.6, edge: 1.5, cc: 1, action: 1,
      b: [3.2, 3, 20.8, 38, 10.4, 1.9], lens: [[13.6, 13.2, 7.7], [13.6, 30.8, 7.7]], ring: 1.3, flash: [30.4, 22, 2.9], mic: [21.6, 22, .55] },
    n13p: { frame: "steel", back: "matte", bump: "gloss", tone: .22, R: 11, edge: .45, notch: 1,
      b: [2.8, 2.8, 36.4, 37.4, 9.6, 1.9], lens: [[12.1, 12.7, 7.5], [12.1, 30.3, 7.5], [28.6, 21.5, 7.5]], ring: 1.5, flash: [30.2, 9.2, 2.8], lidar: [30.2, 34, 2.8], mic: [20.6, 34.6, .5] },
    di14p: { frame: "steel", back: "matte", bump: "gloss", tone: .15, R: 11.4, edge: .45,
      b: [2.8, 2.8, 39.4, 40.4, 10.4, 2.3], lens: [[13.8, 13.8, 7.9], [13.8, 32.9, 7.9], [31, 23.4, 7.9]], ring: 1.7, flash: [32, 10, 2.9], lidar: [32, 36.8, 2.9], mic: [22.6, 37.2, .5] },
    di15p: { frame: "tiBrush", back: "matte", bump: "gloss", tone: .1, R: 11.8, edge: 1.5, action: 1,
      b: [2.8, 2.8, 39.2, 40.2, 10.6, 2.3], lens: [[13.8, 13.8, 7.9], [13.8, 32.9, 7.9], [31, 23.4, 7.9]], ring: 1.7, flash: [32, 10, 2.9], lidar: [32, 36.8, 2.9], mic: [22.6, 37.2, .5] },
    di16p: { frame: "tiBlast", back: "matte", bump: "gloss", tone: .06, R: 12.6, edge: 1.5, cc: 1, action: 1,
      b: [2.8, 2.8, 39.4, 40.6, 11.2, 2.3], lens: [[13.9, 13.9, 7.9], [13.9, 33.1, 7.9], [31.5, 23.5, 7.9]], ring: 1.8, flash: [32, 10.1, 2.9], lidar: [32, 37, 2.9], mic: [22.8, 37.6, .5] },
    air: { frame: "tiMirror", back: "matte", bump: "satin", tone: .1, R: 12.8, edge: 1.3, cc: 1, action: 1,
      b: [3.3, 3, 0, 24.6, 12.3, 2.2], wide: 1, lens: [[15.6, 15.3, 7.6]], ring: 1.4, flash: [-15.6, 15.3, 2.9], mic: [28, 15.3, .55] },
    p17: { frame: "aluPro", back: "aluPro", bump: "aluPro", tone: 0, R: 12.8, edge: 2.4, cc: 1, action: 1, uni: 1,
      b: [2.5, 2.5, 0, 41.6, 11.6, 2.2], wide: 1, lens: [[14.5, 14.4, 8.1], [14.5, 34, 8.1], [32.4, 24.2, 8.1]], ring: 1.7, flash: [-13.6, 13.8, 3.3], lidar: [-13.6, 34, 3.4], mic: [-13.6, 24, .5],
      panel: [3.4, 48.8, 0, 0, 6.5] },
  };
  // iPhone Duo: dos mitades unidas por una bisagra a la izquierda de la pantalla exterior.
  // hx: eje de la bisagra · half: grosor de cada mitad · open: ancho abierto
  DESIGN.duo = { frame: "tiMirror", back: "matte", bump: "gloss", tone: .04, R: 14.4, edge: .8, notch: 0, fold: { hx: -40.25, half: 5.2, open: 164.6 },
    b: [4.4, 4.2, 62.5, 21.4, 10.7, 1.7], lens: [[15, 14.9, 7.6], [31.4, 14.9, 7.6]], ring: 1.4, flash: [57.2, 18.6, 2.3], mic: [57.2, 11, .8] };
  DESIGN.p18 = { ...DESIGN.p17, small: 1 };

  // Alto de referencia para las imágenes: el Duo es más ancho que alto y se encuadra por su ancho
  const fitH = (m) => (DESIGN[m.design].fold ? SIZE[m.id][0] * 402 / 188 : SIZE[m.id][1]);

  // Tono real cuando el de la muestra no basta (marco y espalda no siempre son iguales)
  const FRAME = { "13|Rosa": "#e9c9c0", "14-pro|Oro": "#d9c08f", "14-pro-max|Oro": "#d9c08f", "13-pro|Oro": "#dcc096", "13-pro-max|Oro": "#dcc096", "17-air|Oro claro": "#dcc48f", "17-air|Azul cielo": "#b4cbe0", "duo|Blanco estrella": "#e4e0d8", "duo|Cielo nocturno": "#2b3950" };

  // ---------------------------------------------------------
  // 2. COLOR (lineal) Y GEOMETRÍA
  // ---------------------------------------------------------
  const lin = (h) => { h = h.replace("#", ""); return [0, 2, 4].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2)); };
  const lumL = (c) => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  const mixA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  // tone > 0: más profundo y saturado (como el vidrio de la cámara del 16) · tone < 0: más claro y lechoso
  const tone = (c, k) => (k >= 0 ? c.map((v) => Math.pow(v, 1 + k)) : mixA(c, [1, 1, 1].map(() => .35 + lumL(c) * .6), -k));

  const M = { FRAME: 0, BACK: 1, BUMP: 2, RING: 3, LENS: 4, BLACK: 5, FLASH: 6, LIDAR: 7, SCREEN: 8, HOLE: 9, FRONT: 10, PANEL: 11, PORT: 12, INNER: 13 };

  // Contorno con esquina continua (superelipse), no un arco de círculo simple
  // r puede ser un número o una lista [arriba der., arriba izq., abajo izq., abajo der.]
  function roundRect(w, h, rr, seg = 22, n = 2.35) {
    const out = [];
    for (let q = 0; q < 4; q++) {
      const r = Array.isArray(rr) ? rr[q] : rr, k = Math.min(r * 1.16, w / 2, h / 2);
      const round = r >= Math.min(w, h) / 2 - .2; // píldora: arco normal
      const e = round ? 2 : n;
      const sx = q === 0 || q === 3 ? 1 : -1, sy = q < 2 ? 1 : -1;
      for (let i = 0; i <= seg; i++) {
        let t = (i / seg) * Math.PI / 2; if (q % 2) t = Math.PI / 2 - t;
        const c = Math.cos(t), s = Math.sin(t);
        const px = Math.pow(c, 2 / e), py = Math.pow(s, 2 / e);
        let nx = Math.pow(px, e - 1), ny = Math.pow(py, e - 1); const l = Math.hypot(nx, ny);
        out.push([sx * (w / 2 - k + k * px), sy * (h / 2 - k + k * py), sx * nx / l, sy * ny / l]);
      }
    }
    return out;
  }
  const circle = (r, seg = 56) => Array.from({ length: seg }, (_, i) => { const a = (i / seg) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [r * c, r * s, c, s]; });
  // Cuarto de elipse: de la cara (z0) hacia el costado
  const arc = (o0, z0, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * Math.PI / 2, x = Math.sin(t) / a, y = Math.cos(t) / b, l = Math.hypot(x, y); return [o0 + a * Math.sin(t), z0 - b * (1 - Math.cos(t)), x / l, y / l]; });

  class Mesh {
    constructor() { this.v = []; this.i = []; this.n = 0; this.part = 0; } // part: 0 fija · 1 mitad que se abre · 2 lomo de la bisagra
    vert(p, n, m, ax, ay) { this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], m + this.part * 32, ax, ay); return this.n++; }
    // Recorre un contorno con un perfil [desfase, z, normal hacia afuera, normal z]
    sweep(ol, prof, m, T) {
      const s = this.n, L = ol.length, P = prof.length;
      prof.forEach(([o, z, no, nz]) => ol.forEach(([x, y, nx, ny]) => this.vert(T.p(x + nx * o, y + ny * o, z), T.n(nx * no, ny * no, nz), m, x, y)));
      for (let a = 0; a < P - 1; a++) for (let b = 0; b < L; b++) { const c = (b + 1) % L, i0 = s + a * L + b, i1 = s + a * L + c, j0 = i0 + L, j1 = i1 + L; this.i.push(i0, j0, i1, i1, j0, j1); }
    }
    cap(ol, off, z, m, T, scale = 1) {
      const c = this.vert(T.p(0, 0, z), T.n(0, 0, 1), m, 0, 0), s = this.n, L = ol.length;
      ol.forEach(([x, y, nx, ny]) => this.vert(T.p(x + nx * off, y + ny * off, z), T.n(0, 0, 1), m, (x + nx * off) / scale, (y + ny * off) / scale));
      for (let b = 0; b < L; b++) this.i.push(c, s + b, s + (b + 1) % L);
    }
  }
  const basis = (o, u, v, w) => ({
    p: (x, y, z) => [0, 1, 2].map((i) => o[i] + u[i] * x + v[i] * y + w[i] * z),
    n: (x, y, z) => [0, 1, 2].map((i) => u[i] * x + v[i] * y + w[i] * z),
  });

  function build(m) {
    const D = DESIGN[m.design], [W, H, d] = SIZE[m.id] || SIZE["17-pro"], me = new Mesh(), hz = d / 2;
    const F = basis([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);        // cara frontal
    const B = basis([0, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, -1]);      // cara trasera (x crece hacia la derecha del que mira)
    if (D.fold) buildFold(me, D, W, H, d, F, B);
    const ol = roundRect(W, H, D.R, 26);

    // ---- cuerpo ----
    if (!D.fold) {
    const eF = Math.min(D.edge, 1.5), eB = D.edge, gl = .42;
    const flat = (o, z0, z1) => [[o, z0, 1, 0], [o, z1, 1, 0]];
    // vidrio frontal con canto redondeado
    me.cap(ol, -eF - gl - .1, hz, M.SCREEN, F);
    me.sweep(ol, arc(-eF - gl - .1, hz, gl, .3), M.FRONT, F);
    // marco: canto frontal, costado y canto trasero
    me.sweep(ol, [...arc(-eF - .12, hz - .1, eF + .12, eF), ...flat(0, hz - .1 - eF, -(hz - .1 - eB)), ...arc(-eB - .12, hz - .1, eB + .12, eB).reverse().map(([o, z, no, nz]) => [o, -z, no, -nz])], M.FRAME, F);
    // espalda
    if (D.uni) me.cap(ol, -eB - .12, hz - .1, M.BACK, B);
    else { me.cap(ol, -eB - gl - .1, hz, M.BACK, B); me.sweep(ol, arc(-eB - gl - .1, hz, gl, .28), M.BACK, B); }
    }
    const zB = D.uni ? hz - .1 : hz;

    // ---- módulo de cámaras ----
    const at = (x, y, z) => { const X = (x < 0 ? W + x : x) - W / 2, Y = H / 2 - y; return basis([-X, Y, -z], [-1, 0, 0], [0, 1, 0], [0, 0, -1]); };
    const [bx, by, bw0, bh, br, bt] = D.b, bw = bw0 || W - bx * 2;
    const bo = roundRect(bw, bh, br, 24), Tb = at(bx + bw / 2, by + bh / 2, zB);
    const wdt = D.uni ? 1.9 : 1.5, prof = [];
    for (let i = 0; i <= 14; i++) { // subida en S: base cóncava y borde superior convexo, como el vidrio esculpido
      const t = i / 14, s = t * t * (3 - 2 * t), ds = 6 * t * (1 - t) * bt / wdt, l = Math.hypot(ds, 1);
      prof.push([wdt * .55 - wdt * t, s * bt, ds / l, 1 / l]);
    }
    me.sweep(bo, prof, M.BUMP, Tb); me.cap(bo, -wdt * .45, bt, M.BUMP, Tb);
    const zT = zB + bt;

    // ---- lentes ----
    D.lens.forEach(([x, y, r]) => {
      const T = at(x, y, zT), h = D.ring, c = circle(r), rim = D.uni ? .8 : .62, e = .32;
      me.sweep(c, [[.22, 0, .5, .86], [.05, .12, .9, .4], [0, .3, 1, 0], [0, h - e, 1, 0], ...arc(-e, h, e, e, 6).reverse(), [-rim, h, 0, 1]], M.RING, T);
      me.sweep(c, [[-rim, h, -.7, .7], [-rim - .22, h - .24, -.7, .7]], M.RING, T);
      me.cap(circle(r - rim - .2), 0, h - .22, M.LENS, T, r - rim - .2);
    });
    const disc = (p, mat, onTop, rise = .06) => {
      if (!p) return; const T = at(p[0], p[1], onTop ? zT : zB), c = circle(p[2], 40);
      if (mat === M.HOLE) return me.cap(c, 0, .03, mat, T, p[2]);
      me.sweep(c, [[.18, .015, .3, .95], [.02, rise, .5, .86], [-.12, rise, 0, 1]], M.RING, T);
      me.cap(c, -.12, rise + .01, mat, T, p[2]);
    };
    const inBump = (p) => p && (p[0] < 0 || p[0] < bx + bw);
    disc(D.flash, M.FLASH, inBump(D.flash)); disc(D.lidar, M.LIDAR, true); disc(D.mic, M.HOLE, inBump(D.mic));

    // ---- ventana de vidrio (17 Pro / 18 Pro) ----
    if (D.panel) {
      const [px, py] = D.panel, ph = H - py - px, pw = W - px * 2, o = roundRect(pw, ph, D.panel[4] + 2.4, 20), T = at(px + pw / 2, py + ph / 2, zB);
      me.cap(o, 0, .02, M.PANEL, T);
    }

    if (D.fold) return pack();
    // ---- botones ----
    const L = basis([-W / 2, 0, 0], [0, 0, 1], [0, 1, 0], [-1, 0, 0]), Rr = basis([W / 2, 0, 0], [0, 0, -1], [0, 1, 0], [1, 0, 0]);
    const button = (S, yTop, len, w, rise, mat = M.RING) => {
      const o = roundRect(w, len, w / 2, 8), T = { p: (x, y, z) => S.p(x, H / 2 - yTop - len / 2 + y, z), n: S.n };
      me.sweep(o, [[.16, .01, .2, .98], [0, .02, 1, 0], [0, rise - .15, 1, 0], ...arc(-.2, rise, .2, .15, 4).reverse()], mat, T); me.cap(o, -.2, rise, mat, T);
    };
    const bwid = Math.min(3.2, d * .4), k = H / 147;
    button(L, 31.5 * k, D.action ? 7.5 : 6, D.action ? bwid : 2.2, .4);
    button(L, 45 * k, 11.2, bwid, .4); button(L, 60 * k, 11.2, bwid, .4);
    button(Rr, 48 * k, 17.5, bwid, .4);
    if (D.cc) button(Rr, 88 * k, 17, 3.2, .04, M.PANEL);

    // ---- puerto y altavoces ----
    const U = basis([0, -H / 2, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0]);
    const slot = (x, w, h2) => me.cap(roundRect(w, h2, h2 / 2, 8), 0, .02, M.PORT, { p: (a, b, c) => U.p(a + x, b, c), n: U.n }, h2 / 2);
    slot(0, 8.9, 3.1); [-1, 1].forEach((s) => { slot(s * 7.4, 1.5, 1.5); for (let i = 0; i < 5; i++) slot(s * (11 + i * 2.5), 1.35, 1.35); });

    return pack();
    function pack() { return { v: new Float32Array(me.v), i: new Uint32Array(me.i), D, W, H, d, bump: [bx + bw / 2 - W / 2, H / 2 - by - bh / 2, bw / 2, bh / 2, br], lens: D.lens.map(([x, y, r]) => [x - W / 2, H / 2 - y, r]) }; }
  }

  // Cuerpo del plegable, dibujado cerrado; el shader gira la mitad de la pantalla exterior alrededor de la bisagra
  function buildFold(me, D, W, H, d, F, B) {
    const { hx, half } = D.fold, hz = d / 2, zi = hz - half, x1 = W / 2, w = x1 - hx, cx = (x1 + hx) / 2, gl = .42;
    const shift = (o, x) => o.map(([a, b, c, e]) => [a + x, b, c, e]), mirror = (o) => o.map(([a, b, c, e]) => [-a, b, -c, e]);
    const ol = shift(roundRect(w, H, [D.R, 2.4, 2.4, D.R], 26), cx);
    // marco de una mitad entre za (cara exterior) y zb (cara interior); T la voltea para la trasera
    const shell = (o, T, mat, front) => {
      const eo = D.edge, ei = .55, a = arc(-eo - .12, hz - .1, eo + .12, eo), b = arc(-ei - .12, -zi - .06, ei + .12, ei).reverse().map(([q, z, no, nz]) => [q, -z, no, -nz]);
      me.sweep(o, [...a, [0, hz - .1 - eo, 1, 0], [0, zi + .06 + ei, 1, 0], ...b], M.FRAME, T);
      me.cap(o, -eo - gl - .1, hz, mat, T); me.sweep(o, arc(-eo - gl - .1, hz, gl, .3), front, T);
    };
    // pantalla interior: llega apenas más allá del eje para que las dos mitades formen una sola imagen
    const inner = (sgn) => me.cap(shift(roundRect(w - .1, H - 1.4, [D.R - .7, .01, .01, D.R - .7], 26), cx - .65), 0, 0, M.INNER, { p: (x, y) => [x, y, sgn * -zi], n: () => [0, 0, sgn] });
    const pill = (S, x, y, w, len, rise, mat = M.RING) => {
      const o = roundRect(w, len, Math.min(w, len) / 2, 8), T = { p: (a, b, z) => S.p(x + a, y + b, z), n: S.n };
      if (rise < .03) return me.cap(o, 0, rise, mat, T);
      me.sweep(o, [[.16, .01, .2, .98], [0, .02, 1, 0], [0, rise - .15, 1, 0], ...arc(-.2, rise, .2, .15, 4).reverse()], mat, T); me.cap(o, -.2, rise, mat, T);
    };
    const side = basis([W / 2, 0, 0], [0, 0, -1], [0, 1, 0], [1, 0, 0]), top = basis([0, H / 2, 0], [1, 0, 0], [0, 0, -1], [0, 1, 0]), bot = basis([0, -H / 2, 0], [1, 0, 0], [0, 0, 1], [0, -1, 0]);
    const zm = zi + half / 2; // centro de cada mitad
    // mitad fija: cámaras, botones
    shell(mirror(ol), B, M.BACK, M.BACK); inner(1);
    pill(side, zm, H / 2 - 42.8, 2.7, 18.6, .4); pill(side, zm, H / 2 - 69.5, 2.7, 16.5, .04, M.PANEL);
    pill(top, hx + 42.2, zm, 10.9, 2.4, .4); pill(top, hx + 55.9, zm, 10.9, 2.4, .4);
    [-24, -21.7, -19.4, -17.1, 17.1, 19.4, 21.7].forEach((x) => pill(bot, hx + 41 + x, -zm, 1.25, 1.25, .02, M.PORT));
    // mitad que se abre: pantalla exterior, USB-C y altavoz
    me.part = 1; shell(ol, F, M.SCREEN, M.FRONT); inner(-1);
    pill(bot, hx + 41, zm, 8.6, 2.7, .02, M.PORT); [-7.4, 7.4].forEach((x) => pill(bot, hx + 41 + x, zm, 1.4, 1.4, .02, M.PORT));
    for (let i = 0; i < 6; i++) pill(top, hx + 41 + i * 2.6, -zm, 1.35, 1.35, .02, M.PORT);
    // lomo de la bisagra
    me.part = 2; const lx = -W / 2 - hx, so = shift(roundRect(-lx - .6, 8.8, .55, 8), hx + (lx - .6) / 2), h2 = H / 2 - .9;
    me.sweep(so, [[-.3, h2, 0, 1], [0, h2 - .3, 1, .2], [0, -h2 + .3, 1, -.2], [-.3, -h2, 0, -1]], M.PANEL, { p: (x, y, z) => [x, z, y], n: (x, y, z) => [x, z, y] });
    me.cap(so, -.3, h2, M.PANEL, { p: (x, y, z) => [x || hx + (lx - .6) / 2, z, y], n: () => [0, 1, 0] }); me.cap(so, -.3, -h2, M.PANEL, { p: (x, y, z) => [x || hx + (lx - .6) / 2, z, y], n: () => [0, -1, 0] });
    me.part = 0;
  }

  // ---------------------------------------------------------
  // 3. PANTALLA (fondo propio, dibujado aquí)
  // ---------------------------------------------------------
  function wallpaper(g, w, h, hex, px) {
    let gr;
    // color del equipo llevado a un tono vivo para el fondo
    const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255), mx = Math.max(...rgb), mn = Math.min(...rgb), dl = mx - mn;
    let hue = 235; if (dl > .05) { hue = mx === rgb[0] ? ((rgb[1] - rgb[2]) / dl) % 6 : mx === rgb[1] ? (rgb[2] - rgb[0]) / dl + 2 : (rgb[0] - rgb[1]) / dl + 4; hue = (hue * 60 + 360) % 360; }
    const hs = (dh, s, l, a = 1) => `hsla(${(hue + dh + 360) % 360},${s}%,${l}%,${a})`;
    gr = g.createLinearGradient(0, 0, w * .5, h); gr.addColorStop(0, hs(-6, 55, 26)); gr.addColorStop(.45, hs(4, 60, 12)); gr.addColorStop(1, hs(14, 55, 5)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // cintas de luz: cada una es un degradado que nace en un filo brillante y se pierde en sombra
    const blob = (x, y, rad, c0) => { gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, c0); gr.addColorStop(1, "transparent"); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
    blob(w * .82, h * .30, w * .95, hs(-14, 85, 58, .75)); blob(w * .1, h * .72, w * .9, hs(12, 80, 46, .6));
    [[.40, .30, .72, -10, 1], [.52, .62, .34, 0, .95], [.70, .44, .86, 10, .9], [.90, .74, .62, 18, .8]].forEach(([y0, y1, y2, dh, al], i) => {
      g.beginPath(); g.moveTo(-8, h * y0); g.bezierCurveTo(w * .35, h * (y1 - .12), w * .55, h * (y2 + .10), w + 8, h * (y2 - .16)); g.lineTo(w + 8, h + 8); g.lineTo(-8, h + 8); g.closePath();
      gr = g.createLinearGradient(w * .2, h * (y0 - .12), w * .75, h * (y0 + .42)); gr.addColorStop(0, hs(dh - 8, 88, 66, al)); gr.addColorStop(.22, hs(dh, 78, 42, al)); gr.addColorStop(.6, hs(dh + 6, 70, 16, al)); gr.addColorStop(1, hs(dh + 10, 60, 6, al));
      g.shadowColor = "rgba(0,0,8,.7)"; g.shadowBlur = 9 * px; g.shadowOffsetY = -2 * px; g.fillStyle = gr; g.fill(); g.shadowColor = "transparent"; g.shadowBlur = 0;
      g.save(); g.clip(); [[5, .10], [2.2, .18], [.5, .55]].forEach(([lw, a]) => { g.lineWidth = lw; g.strokeStyle = hs(dh - 10, 95, 84, a); g.stroke(); }); g.restore();
    });
  }

  // Duo: pantalla exterior a la izquierda e interior a la derecha, en una sola textura
  function foldTexture(m, hex, big) {
    const [W, H] = SIZE[m.id], D = DESIGN[m.design], { hx, open } = D.fold, px = big ? 13 : 7, c = document.createElement("canvas");
    c.width = Math.round((W + open) * px); c.height = Math.round(H * px); const g = c.getContext("2d"); g.scale(px, px); g.fillStyle = "#020203"; g.fillRect(0, 0, W + open, H);
    const path = (x, y, a, b, rr) => { const o = roundRect(a, b, rr, 20); g.beginPath(); o.forEach(([X, Y], i) => g[i ? "lineTo" : "moveTo"](x + a / 2 + X, y + b / 2 + Y)); g.closePath(); };
    const f = "Inter, system-ui, sans-serif", text = (t, x, y, size, al) => { g.fillStyle = "#fff"; g.textAlign = "center"; g.globalAlpha = al; g.font = `600 ${size}px ${f}`; g.fillText(t, x, y); g.globalAlpha = 1; };
    const face = (x, w, h, rr, draw) => { g.save(); path(x, (H - h) / 2, w, h, rr); g.clip(); g.translate(x, (H - h) / 2); wallpaper(g, w, h, hex, px); draw(w, h); g.restore(); };
    const icons = (x, h) => { g.globalAlpha = .2; g.fillStyle = "#fff"; [h - 22, h - 10.5].forEach((y) => { g.beginPath(); g.arc(x, y, 3.9, 0, 7); g.fill(); }); g.globalAlpha = .95;
      g.save(); g.translate(x, h - 22); g.beginPath(); g.moveTo(-.8, -1.9); g.lineTo(.8, -1.9); g.lineTo(.42, -.4); g.lineTo(.42, 1.9); g.lineTo(-.42, 1.9); g.lineTo(-.42, -.4); g.fill(); g.restore();
      g.save(); g.translate(x, h - 10.5); g.beginPath(); g.roundRect(-1.8, -1.1, 3.6, 2.6, .5); g.rect(-.7, -1.6, 1.4, .6); g.fill(); g.restore(); g.globalAlpha = 1; };
    face(W / 2 + hx + 2.5, 77.2, 112.3, [D.R - 2.4, 1.4, 1.4, D.R - 2.4], (w, h) => {
      text("sábado, 19 de diciembre", w / 2, h * .14, 3.2, .92); text("9:41", w / 2, h * .32, 19, .96); icons(w - 9.5, h);
      path(w / 2 - 12, h - 2.4, 24, .8, .4); g.fill();
      const x = w - 7.4, y = 9.2, gr = g.createRadialGradient(x - .3, y - .3, 0, x, y, 1.5); g.fillStyle = "#020203"; path(x - 2.7, y - 3.7, 5.4, 7.4, 2.7); g.fill();
      gr.addColorStop(0, "#33459a"); gr.addColorStop(.35, "#141b46"); gr.addColorStop(1, "#0c0e16"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 1.5, 0, 7); g.fill();
    });
    face(W + (open - 157.7) / 2, 157.7, 110.9, D.R - 3, (w, h) => { text("sábado, 19 de diciembre", w / 2, h * .15, 3.6, .92); text("9:41", w / 2, h * .35, 24, .96); icons(w - 11, h); path(w / 2 - 20, h - 2.6, 40, .8, .4); g.fill(); });
    return c;
  }

  function screenTexture(m, hex, big) {
    if (DESIGN[m.design].fold) return foldTexture(m, hex, big);
    const [W, H, , bz] = SIZE[m.id], D = DESIGN[m.design], px = big ? 14 : 9;
    const c = document.createElement("canvas"); c.width = Math.round(W * px); c.height = Math.round(H * px);
    const g = c.getContext("2d"); g.scale(px, px);
    g.fillStyle = "#020203"; g.fillRect(0, 0, W, H);
    const w = W - bz * 2, h = H - bz * 2, r = D.R - bz * .75;
    const path = (x, y, a, b, rr) => { const o = roundRect(a, b, rr, 20); g.beginPath(); o.forEach(([X, Y], i) => g[i ? "lineTo" : "moveTo"](x + a / 2 + X, y + b / 2 + Y)); g.closePath(); };
    g.save(); path(bz, bz, w, h, r); g.clip(); g.translate(bz, bz);
    wallpaper(g, w, h, hex, px);
    g.fillStyle = "#fff"; g.textAlign = "center"; const f = `Inter, system-ui, sans-serif`;
    let gr; g.font = `600 3.1px ${f}`; g.globalAlpha = .92; g.fillText("sábado, 19 de diciembre", w / 2, h * .135); g.font = `600 17.5px ${f}`; g.globalAlpha = .96; g.fillText("9:41", w / 2, h * .235);
    // accesos inferiores y barra de inicio
    g.globalAlpha = .2; [[.17], [.83]].forEach(([x]) => { g.beginPath(); g.arc(w * x, h * .925, 3.9, 0, 7); g.fill(); });
    g.globalAlpha = .95; g.save(); g.translate(w * .17, h * .925); g.beginPath(); g.moveTo(-.8, -1.9); g.lineTo(.8, -1.9); g.lineTo(.8, -1.5); g.lineTo(-.8, -1.5); g.moveTo(-.8, -1.2); g.lineTo(.8, -1.2); g.lineTo(.42, -.4); g.lineTo(.42, 1.9); g.lineTo(-.42, 1.9); g.lineTo(-.42, -.4); g.fill(); g.restore();
    g.save(); g.translate(w * .83, h * .925); g.beginPath(); g.roundRect(-1.8, -1.1, 3.6, 2.6, .5); g.rect(-.7, -1.6, 1.4, .6); g.fill(); g.fillStyle = "#555"; g.beginPath(); g.arc(0, .2, .75, 0, 7); g.fill(); g.restore();
    path(w / 2 - 11.5, h - 2.2, 23, .8, .4); g.fill(); g.globalAlpha = 1;
    // muesca o Dynamic Island con la cámara frontal
    g.fillStyle = "#020203"; let cx, cy;
    if (D.notch) {
      const nw = 26.8, nh = 5.5; cy = 2.6; cx = w / 2 - 8.6; g.beginPath(); g.moveTo(w / 2 - nw / 2 - 1.4, -1); g.lineTo(w / 2 - nw / 2 - 1.4, 0); g.quadraticCurveTo(w / 2 - nw / 2, 0, w / 2 - nw / 2, 1.4); g.lineTo(w / 2 - nw / 2, nh - 3.2); g.quadraticCurveTo(w / 2 - nw / 2, nh, w / 2 - nw / 2 + 3.4, nh);
      g.lineTo(w / 2 + nw / 2 - 3.4, nh); g.quadraticCurveTo(w / 2 + nw / 2, nh, w / 2 + nw / 2, nh - 3.2); g.lineTo(w / 2 + nw / 2, 1.4); g.quadraticCurveTo(w / 2 + nw / 2, 0, w / 2 + nw / 2 + 1.4, 0); g.lineTo(w / 2 + nw / 2 + 1.4, -1); g.fill();
    } else { const iw = D.small ? 13.5 : 20.7, ih = 6; path(w / 2 - iw / 2, 1.9, iw, ih, ih / 2); g.fill(); cx = w / 2 + iw / 2 - 3; cy = 1.9 + ih / 2; }
    gr = g.createRadialGradient(cx - .3, cy - .3, 0, cx, cy, 1.55); gr.addColorStop(0, "#33459a"); gr.addColorStop(.35, "#141b46"); gr.addColorStop(.7, "#0a0c18"); gr.addColorStop(1, "#11131a"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, 1.55, 0, 7); g.fill();
    g.fillStyle = "rgba(190,210,255,.75)"; g.beginPath(); g.arc(cx - .45, cy - .5, .2, 0, 7); g.fill();
    g.restore();
    // auricular
    g.fillStyle = "#15161a"; path(W / 2 - 5.5, D.notch ? bz - .6 : bz * .5, 11, .55, .27); g.fill();
    return c;
  }

  // ---------------------------------------------------------
  // 4. SHADERS: estudio fotográfico con cajas de luz
  // ---------------------------------------------------------
  const VS = `#version 300 es
  in vec3 aP; in vec3 aN; in vec3 aM; uniform mat4 uVP; uniform mat3 uR; uniform vec3 uT; uniform vec3 uFold; // giro de la bisagra, eje x, activo
  out vec3 vO; out vec3 vN; out vec3 vNo; out vec3 vW; out vec2 vA; flat out int vM;
  vec3 yaw(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(p.x*c-p.z*s, p.y, p.x*s+p.z*c); }
  void main(){ int k=int(aM.x+.5), part=k>>5; vM=k&31; vO=aP; vNo=aN; vA=aM.yz; vec3 P=aP, Q=aN;
    if(uFold.z>.5){ // abre la mitad móvil y reparte el giro para que el equipo quede simétrico frente al cliente
      float th=uFold.x, fi=(3.14159-th)*.5*smoothstep(0.,1.9,th), a=part==1?th+fi:part==2?th*.5+fi:fi, hx=uFold.y;
      P=yaw(P-vec3(hx,0.,0.),a); Q=yaw(Q,a); float m=-hx; vec2 mid=vec2(cos(fi)+cos(th+fi),sin(fi)+sin(th+fi))*.5*m; P.xz-=mid; }
    vec3 w=uR*P+uT; vW=w; vN=uR*Q; gl_Position=uVP*vec4(w,1.); }`;

  const FS = `#version 300 es
  precision highp float; precision highp int;
  in vec3 vO; in vec3 vN; in vec3 vNo; in vec3 vW; in vec2 vA; flat in int vM; out vec4 o;
  uniform mat3 uR; uniform vec3 uCam; uniform vec3 uCol[14]; uniform vec4 uFin[14]; uniform vec3 uFold; uniform vec2 uOpen; uniform float uFit;
  uniform vec3 uSize; uniform vec4 uBump; uniform float uBumpR; uniform vec4 uLens[3]; uniform vec4 uPanel; uniform float uNotch; uniform float uUni;
  uniform sampler2D uScr; uniform sampler2D uDefB; uniform sampler2D uDefF; uniform float uHasDef;
  const float PI=3.14159;
  float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
  float sdRR(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
  // caja de luz rectangular vista en la dirección d, desenfocada según la rugosidad
  float box(vec3 d, vec3 c, vec3 up, vec2 h, float bl){
    c=normalize(c); vec3 u=normalize(cross(up,c)), v=cross(c,u); float t=dot(d,c);
    vec2 p=vec2(dot(d,u),dot(d,v))/max(t,.05); vec2 e=smoothstep(h+bl,h-bl,abs(p));
    return e.x*e.y*smoothstep(0.,.25+bl*.3,t)*(h.x/(h.x+bl*.45))*(h.y/(h.y+bl*.45)); }
  vec3 env(vec3 d, float r){
    float bl=.025+r*1.15;
    float y=d.y, sky=smoothstep(-.7-r,.9+r,y);
    vec3 c=mix(vec3(.20,.20,.225),vec3(.62,.64,.69),sky);
    // banderas oscuras: dan contraste a los metales pulidos
    c*=mix(1.,.30,box(d,vec3(-.62,.05,.55),vec3(0,1,0),vec2(.20,3.),bl)*(1.-r*.6));
    c*=mix(1.,.26,box(d,vec3(.66,.0,.42),vec3(0,1,0),vec2(.16,3.),bl)*(1.-r*.6));
    c+=vec3(1.,.985,.96)*2.7*box(d,vec3(-.55,.95,1.),vec3(0,1,0),vec2(.55,.34),bl);        // principal, arriba a la izquierda
    c+=vec3(.93,.96,1.)*2.3*box(d,vec3(1.,.18,.28),vec3(0,1,0),vec2(.15,1.3),bl);           // tira derecha
    c+=vec3(1.)*1.9*box(d,vec3(-1.,.1,.12),vec3(0,1,0),vec2(.17,1.2),bl);                   // tira izquierda
    c+=vec3(.96,.98,1.)*1.5*box(d,vec3(.1,1.,.05),vec3(0,0,1),vec2(1.1,.35),bl);            // cenital
    c+=vec3(.86,.88,1.)*.55*box(d,vec3(.35,-1.,.35),vec3(0,0,1),vec2(1.,.3),bl);            // rebote del piso
    return c; }
  float diffuseL(vec3 n){ return .50+.36*max(0.,dot(n,normalize(vec3(-.42,.62,.78))))+.18*max(0.,n.z)+.10*max(0.,n.y)+.10*max(0.,dot(n,vec3(.9,.1,.3))); }
  // foco: una lámpara cercana arriba a la izquierda, con cono suave. x = luz que baña, y = brillo sobre el material
  vec2 spot(vec3 n, vec3 v, float r){
    float H=uSize.y; vec3 P=vec3(-.13,.25,1.02)*H, l=P-vW; float d=length(l); l/=d;
    float cone=smoothstep(.86,.99,dot(l,normalize(P-vec3(-.05,.17,0.)*H))), at=H*H/(d*d), nl=max(dot(n,l),0.);
    float a=max(r*r,.13), a2=a*a, nh=max(dot(n,normalize(l+v)),0.), q=nh*nh*(a2-1.)+1.;
    return vec2(cone*nl*at, cone*nl*at*min(a2/(q*q)*.08/max(a,.05),6.)); }
  // relieve fino en tres tamaños: el más pequeño solo aparece de cerca, el mayor aguanta en las tarjetas
  float relief(vec2 g, float fw){
    return (vnoise(g*3.4)-.5)*clamp(.45/fw,0.,1.)*mix(.22,.6,clamp((fw-.05)/.15,0.,1.))+(vnoise(g*8.3+17.)-.5)*clamp(.20/fw,0.,1.)*.5+(vnoise(g*19.+5.)-.5)*clamp(.09/fw,0.,1.)*.75; }
  vec3 enc(vec3 c){ c=mix(c,1.-.28*exp(-(c-.72)/.28),step(.72,c)); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
  float ghost(vec2 p, vec2 c, float r){ return exp(-dot(p-c,p-c)/(r*r)); }

  void main(){
    vec3 V=normalize(uCam-vW), N=normalize(vN); if(dot(N,V)<0. && vM!=4) N=normalize(N-1.02*dot(N,V)*V);
    vec4 fin=uFin[vM]; vec3 base=uCol[vM]; float metal=fin.x, rough=fin.y, coat=fin.z, grain=fin.w, ao=1.;
    vec2 bk=vec2(-vO.x,vO.y); // coordenadas de la espalda como la ve el cliente
    float back=step(vO.z,-uSize.z*.5+.6)*step(.4,-vNo.z);

    // ---- sombras de contacto del módulo y de los lentes ----
    if(vM==1||vM==2||vM==11||vM==9){
      if(vM==1||vM==11){ float s=sdRR(bk-uBump.xy-vec2(.5,-1.4),uBump.zw,uBumpR); ao*=1.-.30*exp(-max(s,0.)*.55); s=sdRR(bk-uBump.xy,uBump.zw,uBumpR); ao*=1.-.20*exp(-max(s-.3,0.)*1.5); }
      if(vM==2) for(int i=0;i<3;i++){ if(uLens[i].w<.5) continue; vec2 q=bk-uLens[i].xy; float s=length(q-vec2(.55,-1.5))-uLens[i].z; ao*=1.-.42*exp(-max(s,0.)*.62); s=length(q)-uLens[i].z; ao*=1.-.30*exp(-max(s,0.)*1.9); }
    }

    // ---- textura fina del material ----
    float fw=max(fwidth(vO.x)+fwidth(vO.y)+fwidth(vO.z),1e-4), fade=clamp(.16/fw,0.,1.), tex=0.;
    float smoothR=min(.45,length(fwidth(N))*.55); // antes del relieve, para no apagarlo
    if(grain>0.){
      vec2 g=abs(vNo.z)>.5?vO.xy:(abs(vNo.x)>.5?vO.yz:vO.xz);
      if(grain>1.5){ // cepillado: vetas a lo largo del marco
        float s=vnoise(vec2(g.x*.22,g.y*7.))*.4+vnoise(vec2(g.x*.35,g.y*16.))*.35+vnoise(vec2(g.x*1.3,g.y*34.))*.25; base*=.86+.28*s*fade+.14*(1.-fade); rough+=(s-.5)*.22*fade;
      } else { float k=.5+.3*grain, e=max(fw,.06), h0=relief(g,fw), hx=relief(g+vec2(e,0.),fw)-h0, hy=relief(g+vec2(0.,e),fw)-h0;
        base*=1.+h0*.12*k; tex=h0*k; vec3 t1=abs(vNo.x)>.5?vec3(0,1,0):vec3(1,0,0), t2=abs(vNo.z)>.5?vec3(0,1,0):vec3(0,0,1);
        N=normalize(N-uR*(t1*hx+t2*hy)*.022*k); }
    }
    rough=max(rough,smoothR); // evita brillos dentados en cantos finos

    vec3 R=reflect(-V,N); vec3 Rl=normalize(R+vW*vec3(.0052,.0046,0.)); // las luces están cerca: el reflejo cambia a lo largo del equipo
    float nv=max(dot(N,V),0.), fr=pow(1.-nv,5.); vec3 col;

    if(vM==4){ // ---- lente: vidrio, barril y elementos con profundidad ----
      vec3 vo=transpose(uR)*V; vec2 off=vec2(-vo.x,vo.y)/max(-vo.z,.25); off=-off; vec2 p=vA; float r=length(p);
      vec2 p1=p+off*.16, p2=p+off*.34, p3=p+off*.5; float r1=length(p1), r2=length(p2)/.50, r3=length(p3)/.50, aa=fwidth(r)*1.2;
      vec3 n2=normalize(vec3(p,1.35));
      col=vec3(.003,.0031,.0038);                                                      // tapa negra
      float barrel=smoothstep(.74+aa,.74-aa,r1);
      float ridg=.5+.5*sin(r1*95.); vec3 bc=vec3(.010,.0105,.013)+vec3(.012)*ridg*smoothstep(.5,.72,r1)*(.6+.6*dot(normalize(p1+1e-4),vec2(.5,-.8)));
      col=mix(col,bc,barrel);
      col+=vec3(.10,.105,.12)*smoothstep(.022,.0,abs(r1-.735))*(.35+.65*max(0.,dot(normalize(p1+1e-4),vec2(-.4,-.9))));
      float el=smoothstep(1.+aa*2.,1.-aa*2.,r2);
      vec3 gl=mix(vec3(.004,.005,.012),vec3(.016,.022,.060),smoothstep(.15,1.,r2)); gl+=vec3(.025,.022,.06)*pow(clamp(r2,0.,1.),6.);
      gl=mix(gl,vec3(.0015),smoothstep(.40+aa,.40-aa,r3)*.92);
      vec2 L=vec2(-.42,.55);
      gl+=vec3(.16,.30,.95)*ghost(p3/.5,L*.62,.20)*.75+vec3(.24,.14,.42)*ghost(p3/.5,-L*.55,.26)*.26+vec3(.10,.55,.42)*ghost(p3/.5,-L*.95,.14)*.32;
      gl+=vec3(.75,.85,1.)*ghost(p3/.5,L*.80,.075)*1.0;
      col=mix(col,gl,el); col+=vec3(.045,.05,.065)*smoothstep(.06,.0,abs(r2-1.));
      float cres=smoothstep(.10,.0,abs(r2-.80))*smoothstep(.15,.95,dot(normalize(p2+1e-4),normalize(L))); col+=vec3(.22,.27,.42)*cres*.55;
      vec3 nd=normalize(uR*vec3(-n2.x*.55,n2.y*.55,-1.)); vec3 rd=reflect(-V,nd);
      col+=env(normalize(rd+vW*.004),.02)*(.006+.012*el)*vec3(.75,.85,1.2);
      col+=env(Rl,.02)*(.008+.9*fr);
    } else if(vM==6){ // ---- flash ----
      float r=length(vA); float ring=.5+.5*sin(r*40.); vec3 c=mix(vec3(.95,.93,.88),vec3(.62,.60,.56),ring*.5*smoothstep(.15,.4,r));
      c=mix(c,vec3(1.,.86,.52),smoothstep(.46,.12,r)*.8); c*=1.-.35*smoothstep(.80,1.,r); c*=.86+.2*dot(vA,vec2(-.4,.6));
      col=c*diffuseL(N)*.92+env(Rl,.12)*(.05+.8*fr);
    } else if(vM==7){ float r=length(vA); col=vec3(.0055,.005,.0065)+vec3(.012,.006,.016)*smoothstep(.7,.0,r)+env(Rl,.03)*(.014+.9*fr);
    } else if(vM==9){ col=vec3(.012)+base*.05*length(vA);
    } else if(vM==12){ col=vec3(.006);
    } else if(vM==13){ // ---- pantalla interior del plegable: acabado mate y pliegue suave en el centro ----
      float x=vA.x-uFold.y, th=uFold.x; vec2 uv=vec2(uOpen.y+(.5+vNo.z*x/uOpen.x)*(1.-uOpen.y),.5-vO.y/uSize.y);
      vec3 s=pow(texture(uScr,uv).rgb,vec3(2.2)), mid=normalize(uR*vec3(0.,0.,1.)); float c=smoothstep(7.,0.,abs(x));
      vec3 n=normalize(mix(N,mid,c)); vec3 rr=normalize(reflect(-V,n)+vW*vec3(.0052,.0046,0.)); float f2=pow(1.-max(dot(n,V),0.),5.);
      col=s*(.96+.10*(diffuseL(N)-.9))*(1.-.10*c)+env(rr,.30)*(.0075+.30*f2)+vec3(.010)*exp(-abs(x)*1.1);
    } else if(vM==8||vM==10){ // ---- pantalla ----
      vec2 uv=vec2((vO.x/uSize.x+.5)*uOpen.y,.5-vO.y/uSize.y); vec3 s=vM==8?pow(texture(uScr,uv).rgb,vec3(2.2)):vec3(.0015);
      col=s*1.02+env(Rl,.02)*(.0045+.75*fr);
      float sh=smoothstep(.02,.0,abs(fract((uv.x*.55+uv.y*.42)+R.x*.55-.18)-.5)-.17); col+=vec3(.9,.95,1.)*.007*sh;
    } else {
      // antenas del marco
      if(vM==0){ float e=1.05, sd=step(.72,abs(vNo.x)), tb=step(.72,abs(vNo.y));
        float a=min(abs(abs(vO.y)-(uSize.y*.5-(uUni>.5?16.:15.))),1e3), b=abs(abs(vO.x)-(uSize.x*.5-16.)); float lt=max(sd*smoothstep(e*.5+.12,e*.5-.05,a),tb*smoothstep(e*.5+.12,e*.5-.05,b)*(vO.y>0.?step(0.,vO.x):step(vO.x,0.)));
        if(lt>0.){ base=mix(base,base*.72+.02,lt); metal=mix(metal,0.,lt*.8); rough=mix(rough,.5,lt);}
      }
      if(vM==11&&uUni>.5&&abs(vNo.z)>.5){ float s=sdRR(bk-uPanel.xy,uPanel.zw,8.9); ao*=1.-.38*smoothstep(-.34,-.02,s); }
      float lp=dot(vW.xy,vec2(-.34,.94))/uSize.y; float fall=.80+.22*lp; vec2 sp=spot(N,V,rough);
      vec3 dif=base*(diffuseL(N)*fall+.30*sp.x)*ao, lamp=vec3(1.,.975,.93);
      if(metal>.5){
        vec3 e=env(Rl,rough); if(rough>.2) e=mix(e,vec3(dot(e,vec3(.333))),.4)*.80+diffuseL(N)*.40*fall;
        vec3 f=base+(1.-base)*fr*.6; float k=rough<.2?1.12:1.0; col=(e*(rough>.2?.86:1.)+lamp*sp.y*(rough>.2?.13*(1.+tex*1.6):.25)+(rough>.2?.16*sp.x:0.))*f*k*mix(1.,ao,.85);
      } else {
        float F=(.042+(1.-.042)*fr*(rough>.2?.42:.9))*coat; vec3 e=env(Rl,rough);
        col=dif*(1.-F)+e*F*mix(1.,ao,.5)+lamp*sp.y*coat*(rough>.2?mix(.007,.013,smoothstep(.3,.45,rough))*(1.+tex*1.8):.0035)*ao;
        if(rough>.2) col+=base*env(Rl,.75)*.045; // brillo suave del vidrio mate
        else { float w=box(Rl,vec3(-.30,.36,1.),vec3(0.18,1,0),vec2(.18,.42),.02); col+=vec3(1.)*w*.055*(.4+.6*ao); } // ventana reflejada en vidrio brillante
      }
    }
    if(uHasDef>.5&&vM!=13){ vec2 uv=vec2(0.); float on=0.; float s=402./uFit/200.;
      if(vNo.z<.35&&vM!=4){ uv=vec2(.5-vO.x*s,.5-vO.y*s*200./410.); on=1.; vec4 t=texture(uDefB,uv); col=mix(col,pow(t.rgb/max(t.a,.001),vec3(2.2))*(.55+.5*diffuseL(N)),t.a*on*step(vO.z,.5)); }
      if(vNo.z>.35){ uv=vec2(.5+vO.x*s,.5-vO.y*s*200./410.); vec4 t=texture(uDefF,uv); col=mix(col,pow(t.rgb/max(t.a,.001),vec3(2.2))*.9,t.a); } }
    o=vec4(enc(col)+(hash(gl_FragCoord.xy)-.5)/200.,1.); // tramado: evita bandas en los degradados
  }`;

  // ---------------------------------------------------------
  // 5. MOTOR
  // ---------------------------------------------------------
  const mul = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let w = 0; w < 4; w++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + w] * b[c * 4 + k]; r[c * 4 + w] = s; } return r; };
  const rotM = (yaw, pitch, roll = 0) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
    // Rz · Rx · Ry, por columnas
    const a = [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]]; const r = [a[0].map((v, i) => cz * v - sz * a[1][i]), a[0].map((v, i) => sz * v + cz * a[1][i]), a[2]];
    return new Float32Array([r[0][0], r[1][0], r[2][0], r[0][1], r[1][1], r[2][1], r[0][2], r[1][2], r[2][2]]); };

  class Engine {
    constructor(canvas, opts = {}) {
      this.c = canvas; const gl = this.gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!opts.keep });
      if (!gl) throw new Error("sin WebGL2");
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) || "shader"); return x; };
      const p = this.p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "programa");
      gl.useProgram(p); this.u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace("[0]", ""); this.u[a] = gl.getUniformLocation(p, a); }
      gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); this.geo = {}; this.scr = {};
      this.tScr = this.tex(); this.tB = this.tex(); this.tF = this.tex();
      gl.uniform1i(this.u.uScr, 0); gl.uniform1i(this.u.uDefB, 1); gl.uniform1i(this.u.uDefF, 2);
      this.aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    }
    tex() { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return t; }
    upload(unit, t, src) {
      const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    }
    model(m, ci = 0, big = false) {
      const gl = this.gl, u = this.u; let g = this.geo[m.id];
      if (!g) {
        g = this.geo[m.id] = build(m); g.vao = gl.createVertexArray(); gl.bindVertexArray(g.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW);
        [["aP", 0], ["aN", 12], ["aM", 24]].forEach(([n, o]) => { const l = gl.getAttribLocation(this.p, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, o); });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i, gl.STATIC_DRAW); g.n = g.i.length; g.v = g.i = null;
      }
      this.g = g; const D = g.D, C = m.colors[ci] || m.colors[0], body = lin(C.hex), L = lumL(body);
      const pol = D.frame === "steel" || D.frame === "tiMirror";
      let fr = FRAME[`${m.id}|${C.name}`] ? lin(FRAME[`${m.id}|${C.name}`]) : body;
      if (pol) fr = mixA(fr, [.62, .62, .63], L > .5 ? .35 : .16).map((v) => Math.min(.9, v * 1.05 + .03)); else if (!D.uni) fr = tone(fr, L > .3 ? .22 : 0).map((v) => v * .98 + .012);
      const back = D.back === "gloss" ? tone(body, .06) : body, bump = tone(body, L < .06 ? D.tone * .3 : D.tone);
      const ring = D.uni ? body.map((v) => Math.min(.95, v * 1.06 + .02)) : pol ? fr : mixA(tone(body, D.tone > .4 ? .3 : .1), [.7, .7, .7], .12).map((v) => v + .015);
      const col = [], fin = [], set = (i, c, f) => { col[i] = c; fin[i] = FIN[f] || f; };
      for (let i = 0; i < 14; i++) set(i, [.02, .02, .02], "gloss");
      set(M.FRAME, fr, D.frame); set(M.BACK, back, D.back); set(M.BUMP, bump, D.bump); set(M.RING, ring, D.uni ? "aluPro" : pol ? "steel" : D.frame === "alu" ? [1, .24, 0, 0] : [1, .18, 0, 0]);
      set(M.HOLE, body, "matte"); set(M.PANEL, D.uni ? tone(body, .06).map((v) => v * .96 + .004) : fr, D.uni ? [0, .46, .35, .45] : [1, .2, 0, 0]);
      gl.useProgram(this.p); gl.uniform3fv(u.uCol, col.flat()); gl.uniform4fv(u.uFin, fin.flat()); gl.uniform3f(u.uSize, g.W, g.H, g.d);
      gl.uniform4f(u.uBump, ...g.bump.slice(0, 4)); gl.uniform1f(u.uBumpR, g.bump[4]); gl.uniform1f(u.uUni, D.uni ? 1 : 0); gl.uniform1f(u.uFit, fitH(m)); gl.uniform2f(u.uOpen, D.fold ? D.fold.open : 1, D.fold ? g.W / (g.W + D.fold.open) : 1);
      if (D.panel) { const [px, py] = D.panel; gl.uniform4f(u.uPanel, 0, g.H / 2 - py - (g.H - py - px) / 2, g.W / 2 - px, (g.H - py - px) / 2); }
      const ls = []; for (let i = 0; i < 3; i++) ls.push(...(g.lens[i] ? [...g.lens[i], 1] : [0, 0, 0, 0])); gl.uniform4fv(u.uLens, ls);
      const key = `${m.id}|${C.hex}|${big}`; if (!this.scr[key]) this.scr = { [key]: screenTexture(m, C.hex, big) }; this.upload(0, this.tScr, this.scr[key]);
      this.defects(null, null);
    }
    defects(b, f) { this.upload(1, this.tB, b); this.upload(2, this.tF, f); this.gl.uniform1f(this.u.uHasDef, b || f ? 1 : 0); }
    // cam: yaw, pitch, roll, vh (alto visible en mm), cx, cy (centro en mm), fov
    draw(cam) {
      const gl = this.gl, u = this.u, W = this.c.width, H = this.c.height, f = 1 / Math.tan(cam.fov / 2), dist = cam.vh / 2 * f, n = dist * .5, r = dist * 2, asp = W / H;
      gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const P = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]), Vw = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, -dist, 1]);
      this.vp = mul(P, Vw); this.R = rotM(cam.yaw, cam.pitch, cam.roll || 0); this.T = [-(cam.cx || 0), -(cam.cy || 0), 0];
      gl.uniformMatrix4fv(u.uVP, false, this.vp); gl.uniformMatrix3fv(u.uR, false, this.R); gl.uniform3f(u.uT, ...this.T); gl.uniform3f(u.uCam, 0, 0, dist); const fo = this.g.D.fold; gl.uniform3f(u.uFold, cam.fold || 0, fo ? fo.hx : 0, fo ? 1 : 0);
      gl.bindVertexArray(this.g.vao); gl.drawElements(gl.TRIANGLES, this.g.n, gl.UNSIGNED_INT, 0);
    }
    // punto del equipo (mm) → fracción del canvas; z del giro para saber si mira al cliente
    project(p, n) { const R = this.R, w = [0, 1, 2].map((i) => R[i] * p[0] + R[3 + i] * p[1] + R[6 + i] * p[2] + this.T[i]), v = this.vp, q = v[11] * w[2] + v[15]; return { x: ((v[0] * w[0]) / q + 1) / 2, y: (1 - (v[5] * w[1]) / q) / 2, facing: R[2] * n[0] + R[5] * n[1] + R[8] * n[2] }; }
  }

  // ---------------------------------------------------------
  // 6. API
  // ---------------------------------------------------------
  let ok = null, shared = null;
  function supported() {
    if (ok !== null) return ok;
    try { const g = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true }); ok = !!g; g?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { ok = false; }
    return ok;
  }
  // Imagen fija: mismo encuadre que el dibujo de 200 × 410 (el cuerpo mide 402 de alto)
  function still(m, o = {}) {
    if (o.view === "par") return pair(m, o);
    const h = o.h || 1312, w = o.w || Math.round(h * 200 / 410), ss = o.ss || 2; shared = shared || new Engine(document.createElement("canvas"), { keep: true });
    shared.c.width = w * ss; shared.c.height = h * ss; shared.model(m, o.color || 0, true);
    shared.draw({ yaw: o.view === "front" || o.view === "open" ? 0 : Math.PI, pitch: 0, fold: o.view === "open" ? 2.9 : 0, vh: (o.view === "open" ? DESIGN[m.design].fold.open / 188 * 402 : fitH(m)) * 410 / 402, fov: .12, ...(o.cam || {}) });
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(shared.c, 0, 0, w, h); return c;
  }

  // Plegable para la tarjeta: cerrado por detrás y abierto adelante, en un lienzo de 440 × 300
  function pair(m, o) {
    const h = o.h ? Math.round(o.h * 300 / 410) : 900, w = Math.round(h * 440 / 300), c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), vh = 162;
    const put = (cam, sh) => { g.save(); g.shadowColor = "rgba(30,28,60,.34)"; g.shadowBlur = h * .035; g.shadowOffsetX = sh; g.shadowOffsetY = h * .012; g.drawImage(still(m, { color: o.color, h, w, cam: { vh, fov: .3, ...cam } }), 0, 0); g.restore(); };
    put({ yaw: Math.PI + .34, pitch: .03, cx: 62, cy: -3 }, 0); put({ yaw: -.10, pitch: .03, fold: 2.45, cx: -30, cy: 3 }, -h * .012); return c;
  }

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  class View {
    /** opts: pad (aire alrededor), shift (px hacia abajo), spin (giro automático en rad/s), drag, onFrame(view) */
    constructor(canvas, opts = {}) {
      this.c = canvas; this.o = { pad: 1.16, spin: 0, drag: true, ...opts }; this.e = new Engine(canvas);
      this.s = { yaw: Math.PI, pitch: 0, z: 1, cx: 0, cy: 0, fold: 0 }; this.t = { ...this.s }; this.on = true; this.dirty = true; this.last = 0; this.hold = 0;
      const io = this.io = new IntersectionObserver(([x]) => { this.on = x.isIntersecting; this.kick(); }); io.observe(canvas);
      this.ro = new ResizeObserver(() => { this.dirty = true; this.kick(); }); this.ro.observe(canvas);
      canvas.addEventListener("webglcontextlost", (ev) => { ev.preventDefault(); this.dead = true; this.o.onLost?.(); });
      if (this.o.drag) this.bindDrag();
    }
    bindDrag() {
      const c = this.c; c.style.touchAction = "pan-y"; c.style.cursor = "grab"; let p = null;
      c.addEventListener("pointerdown", (e) => { p = [e.clientX, e.clientY, 0]; c.setPointerCapture(e.pointerId); c.style.cursor = "grabbing"; });
      c.addEventListener("pointermove", (e) => { if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p = [e.clientX, e.clientY, p[2] + Math.abs(dx) + Math.abs(dy)]; this.t.yaw += dx * .011 / this.t.z; this.t.pitch = Math.max(-.9, Math.min(.9, this.t.pitch + dy * .007 / this.t.z)); this.hold = 2.5; this.o.onDrag?.(this); this.kick(); });
      const up = (e) => { if (p && p[2] < 6 && e.type === "pointerup") this.o.onTap?.(this); p = null; c.style.cursor = "grab"; }; c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    }
    set(m, color = 0) { this.m = m; this.e.model(m, color, devicePixelRatio > 1.4); this.dirty = true; this.kick(); }
    setDefects(b, f) { this.e.defects(b, f); this.dirty = true; this.kick(); }
    face(v, extra = 0) { // gira por el camino más corto
      const goal = (v === "front" ? 0 : Math.PI) + extra, T = Math.PI * 2; this.t.yaw = goal + Math.round((this.t.yaw - goal) / T) * T; this.t.pitch = 0; this.kick();
    }
    // Abre o cierra el plegable y se aleja lo justo para que quepa abierto
    fold(on) {
      const D = DESIGN[this.m.design].fold; if (!D) return; this.t.fold = on ? 2.86 : 0;
      this.t.z = on ? Math.min(1, (this.c.clientWidth * .9 / D.open) / (this.c.clientHeight / this.vh())) : 1; this.kick();
    }
    vh() { return (this.o.refH || fitH(this.m)) * this.o.pad; }
    facing() { return Math.cos(this.t.yaw) > 0 ? "front" : "back"; }
    jump() { Object.assign(this.s, this.t); this.dirty = true; this.kick(); }
    kick() { if (this.raf || this.dead || !this.m) return; this.last = 0; this.raf = requestAnimationFrame((t) => this.tick(t)); }
    tick(now) {
      this.raf = 0; if (!this.on || this.dead || !this.c.isConnected) return;
      const dt = Math.min(.05, this.last ? (now - this.last) / 1000 : .016), s = this.s, t = this.t, k = calm() ? 1 : 1 - Math.exp(-dt * (this.o.ease || 7)); this.last = now;
      if (this.hold > 0) this.hold -= dt; else if (this.o.spin && !calm()) t.yaw += this.o.spin * dt;
      let mv = 0; for (const q in s) { const d = t[q] - s[q]; s[q] += d * k; mv += Math.abs(d); }
      const dpr = Math.min(2, devicePixelRatio || 1), w = Math.round(this.c.clientWidth * dpr), h = Math.round(this.c.clientHeight * dpr);
      if (w && h) { if (this.c.width !== w || this.c.height !== h) { this.c.width = w; this.c.height = h; }
        const vh = this.vh() / s.z; this.e.draw({ yaw: s.yaw, pitch: s.pitch, fold: s.fold, roll: this.o.roll || 0, vh, cx: s.cx, cy: s.cy + (this.o.shift || 0) * vh / this.c.clientHeight, fov: .34 }); this.o.onFrame?.(this); }
      this.dirty = false; if (mv > .0008 || (this.o.spin && !calm()) || this.hold > 0) this.raf = requestAnimationFrame((x) => this.tick(x));
    }
    project(p, n) { return this.e.project(p, n); }
    destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.io.disconnect(); this.ro.disconnect(); this.e.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
  }

  window.IPHONE3D = { supported, still, view: (c, o) => new View(c, o), size: (m) => SIZE[m.id], fit: fitH, design: (m) => DESIGN[m.design], has: (m) => !!(SIZE[m.id] && DESIGN[m.design]), outline: roundRect };
})();
