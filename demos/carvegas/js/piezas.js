/* Piezas 3D en metros reales. Cada función devuelve un grupo; las ruedas y frenos giran sobre el eje z. */
const RINES = [['estrella', 'Estrella de 5'], ['multi', 'Multirradio'], ['doble', 'Doble radio'], ['turbina', 'Turbina'], ['acero', 'Acero']];
const LABRADOS = [['ciudad', 'Ciudad', 'Canales rectos que evacuan agua y ruedan en silencio.'], ['deportivo', 'Direccional', 'Dibujo en V con un solo sentido de giro, para agarre en mojado.'], ['mixto', 'Mixto', 'Bloques grandes para pavimento y destapado.']];
/* Medidas comerciales por diámetro de rin */
const MEDIDAS = { 13: ['165/70', '175/70', '185/70'], 14: ['175/65', '185/60', '185/70'], 15: ['185/60', '195/55', '195/65'], 16: ['195/55', '205/55', '215/65'], 17: ['215/55', '225/45', '225/65'], 18: ['225/40', '235/45', '235/60'], 19: ['245/40', '235/55', '255/50'] };
const medir = (m, rin) => { const [a, p] = m.split('/').map(Number), flanco = a * p / 100; return { ancho: a, perfil: p, rin: +rin, flanco, total: rin * 25.4 + 2 * flanco }; };

function crearPiezas(T, R, TX = {}) {
  const P = {}, TAU = Math.PI * 2;
  /* reflejos suaves para metales y pintura */
  const sala = new T.Scene(); sala.add(new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({ color: 0x14171c, side: T.BackSide })));
  for (const [x, y, z, w, h, d, c] of [[0, 5.8, 0, 12, .2, 3, 0xffffff], [0, 5.8, 6, 12, .2, 2, 0xffffff], [-9.8, 2, 0, .2, 4, 12, 0xbcd4ff], [9.8, 1, 3, .2, 3, 8, 0xffe9c4]]) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(c === 0xffffff ? 9 : 3) })); m.position.set(x, y, z); sala.add(m); }
  const pm = new T.PMREMGenerator(R), env = pm.fromScene(sala, .02).texture; pm.dispose(); P.env = env;
  const cache = {};
  const te = (n, k) => { if (!TX[n]) return null; const t = TX[n].clone(); t.repeat.set(k, k); t.needsUpdate = true; return t; }, REL = { m: te('metal_n', 1.5), mr: te('metal_r', 1.5), f: te('mugre_n', 3), fr: te('mugre_r', 1.5) };
  /* metal pulido, pieza fundida o plástico, según rugosidad y metal */
  const mat = P.mat = (c, r = .6, m = 0, o) => { const k = c + '|' + r + '|' + m, nuevo = () => { const q = new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: env, envMapIntensity: m > .5 ? 1.25 : .8, ...o }); if (q.map) return q; if (m > .6 && REL.m) { q.normalMap = REL.m; q.normalScale.set(.35, .35); q.roughnessMap = REL.mr; q.roughness = Math.min(1, r * 2.1); } else if (r < .8 && REL.f) { q.normalMap = REL.f; const e = m > .15 ? .9 : .35; q.normalScale.set(e, e); q.roughnessMap = REL.fr; q.roughness = Math.min(1, r * 1.7); } return q; }; return o ? nuevo() : cache[k] ||= nuevo(); };
  const ACERO = () => mat(0xaab1b9, .35, .85), OSCURO = () => mat(0x2b2f35, .55, .5), CAUCHO = () => mat(0x26282b, .92);
  const poner = P.poner = (g, geo, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k; };
  const cil = P.cil = (g, r, h, m, x, y, z, r2 = r, n = 28) => poner(g, new T.CylinderGeometry(r, r2, h, n), m, x, y, z);
  const cilZ = (...a) => { const k = cil(...a); k.rotation.x = Math.PI / 2; return k; };
  const filo = (w, h, d) => { const b = Math.min(.006, Math.min(w, h, d) * .24); if (b < .0008) return new T.BoxGeometry(w, h, d); const s = new T.Shape(), a = w / 2 - b, c = h / 2 - b; s.moveTo(-a, -c); s.lineTo(a, -c); s.lineTo(a, c); s.lineTo(-a, c); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); g.translate(0, 0, -d / 2 + b); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) + p.getZ(i), p.getY(i) + p.getZ(i)); return g; };
  const caja = P.caja = (g, w, h, d, m, x, y, z) => poner(g, filo(w, h, d), m, x, y, z);
  const grupo = () => new T.Group();
  const extruir = (s, d, b = .003) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 20 }); g.translate(0, 0, -d / 2); return g; };
  const sector = (r1, r2, a, abre) => { const s = new T.Shape(); s.absarc(0, 0, r2, a - abre / 2, a + abre / 2, false); s.absarc(0, 0, r1, a + abre / 2, a - abre / 2, true); return s; };

  /* ---------- ruedas ---------- */
  const texL = {};
  function labrado(tipo) {
    if (texL[tipo]) return texL[tipo];
    const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');  // x = alrededor, y = ancho
    g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, 256, 512); g.strokeStyle = g.fillStyle = '#111';
    const linea = (p, w) => { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    if (tipo === 'ciudad') { for (const y of [110, 205, 307, 402]) g.fillRect(0, y - 11, 256, 22); for (const x of [0, 64, 128, 192]) { linea([[x, 0], [x + 26, 100]], 9); linea([[x + 26, 512], [x, 412]], 9); linea([[x + 20, 216], [x + 38, 296]], 5); linea([[x + 8, 121], [x + 22, 194]], 4); linea([[x + 40, 318], [x + 26, 391]], 4); } }
    if (tipo === 'deportivo') { g.fillRect(0, 246, 256, 20); for (const y of [165, 347]) g.fillRect(0, y - 9, 256, 18); for (const x of [-128, 0, 128, 256]) { linea([[x, 0], [x + 70, 130], [x + 128, 246]], 17); linea([[x, 512], [x + 70, 382], [x + 128, 266]], 17); linea([[x + 64, 0], [x + 108, 90]], 7); linea([[x + 64, 512], [x + 108, 422]], 7); } }
    if (tipo === 'mixto') { for (const k of [0, 128]) { linea([[k - 20, 128], [k + 44, 170], [k + 108, 128]], 24); linea([[k - 20, 384], [k + 44, 342], [k + 108, 384]], 24); linea([[k + 44, 170], [k + 24, 256], [k + 44, 342]], 22); linea([[k + 108, 128], [k + 108, 0]], 26); linea([[k + 44, 0], [k + 44, 60]], 12); linea([[k + 108, 384], [k + 108, 512]], 26); linea([[k + 44, 512], [k + 44, 452]], 12); linea([[k + 74, 236], [k + 110, 276]], 8); } }
    return texL[tipo] = c;
  }
  P.rueda = ({ medida = '205/55', rin = 16, diseno = 'estrella', dibujo = 'ciudad', color = 0xb9bfc7, goma = true, aro = true, marca = true, seg = 72 } = {}) => {
    const d = medir(medida, rin), G = grupo(), Rr = d.rin * .0127, Ro = d.total / 2000, W = d.ancho / 1000, h = Ro - Rr; G.userData = d;
    if (goma) {
      const g = G.goma = grupo(); G.add(g);
      const p = [[Rr - .004, -.4], [Rr + h * .12, -.455], [Rr + h * .45, -.515], [Rr + h * .78, -.495], [Ro - h * .07, -.44], [Ro - .001, -.37]]; const v = [...p, ...p.slice().reverse().map(([r, y]) => [r, -y]), [Rr - .004, -.4]].map(([r, y]) => new T.Vector2(r, y * W));
      const l = poner(g, new T.LatheGeometry(v, seg), mat(0x1b1c1e, .82, 0, { side: T.DoubleSide })); l.rotation.x = Math.PI / 2;
      const c = labrado(dibujo), tx = new T.CanvasTexture(c); tx.wrapS = T.RepeatWrapping; tx.repeat.set(Math.round(Ro * TAU / .13), 1); tx.anisotropy = 8;
      const b = poner(g, new T.CylinderGeometry(Ro + .0015, Ro + .0015, W * .78, seg, 1, true), mat(0x3b3d40, .9, 0, { map: tx, bumpMap: tx, bumpScale: .016 })); b.rotation.x = Math.PI / 2;
      if (marca) { const k = document.createElement('canvas'); k.width = k.height = 1024; const q = k.getContext('2d'); q.translate(512, 512); q.fillStyle = '#e4e6e8'; q.textAlign = 'center'; q.textBaseline = 'middle'; const rt = (Rr + h * .52) / Ro * 512, tam = Math.min(58, h / Ro * 512 * .42); q.font = `700 ${tam}px Poppins,Arial,sans-serif`;
        const arco = (s, a0) => { const paso = tam * .74 / rt; [...s].forEach((ch, i) => { q.save(); q.rotate(a0 + (i - (s.length - 1) / 2) * paso); q.fillText(ch, 0, -rt); q.restore(); }); }; arco(`${medida} R${rin}`, 0); arco(`${medida} R${rin}`, Math.PI); q.fillRect(-rt - 2, -2, 0, 0);
        const m = new T.Mesh(new T.CircleGeometry(Ro * .98, 64), new T.MeshBasicMaterial({ map: new T.CanvasTexture(k), transparent: true, depthWrite: false })); m.geometry.attributes.uv.array.forEach((u, i, a) => a[i] = (u - .5) * .98 + .5); m.position.z = W * .522; m.userData.sinHalo = true; g.add(m); }
    }
    if (aro) {
      const g = G.aro = grupo(); G.add(g); const M = mat(color, .24, .8, {}), z = W * .3;
      const v = [[Rr + .008, -.43], [Rr - .004, -.4], [Rr - .012, -.3], [Rr - .03, -.1], [Rr - .03, .1], [Rr - .012, .34], [Rr - .002, .41], [Rr + .009, .44], [Rr + .006, .45], [Rr - .01, .42]].map(([r, y]) => new T.Vector2(r, y * W));
      const l = poner(g, new T.LatheGeometry(v, seg), mat(color, .24, .8, { side: T.DoubleSide })); l.rotation.x = Math.PI / 2;
      const rad = (a1, a2, w1, w2, giro = 0) => { const s = new T.Shape(), r1 = .045, r2 = Rr - .008, c = Math.cos(giro), n = Math.sin(giro); s.moveTo(r1, -w1); s.quadraticCurveTo(r2 * .55, -w1 * .6 + r2 * .1 * n, r2 * c, r2 * n - w2); s.lineTo(r2 * c, r2 * n + w2); s.quadraticCurveTo(r2 * .55, w1 * .6 + r2 * .1 * n, r1, w1); const k = poner(g, extruir(s, .016, .004), M, 0, 0, z); k.rotation.z = a1; };
      if (diseno === 'estrella') for (let i = 0; i < 5; i++) rad(i / 5 * TAU + .314, 0, .032, .024);
      if (diseno === 'multi') for (let i = 0; i < 14; i++) rad(i / 14 * TAU, 0, .009, .008);
      if (diseno === 'doble') for (let i = 0; i < 5; i++) for (const q of [-.2, .2]) rad(i / 5 * TAU + .314 + q * .5, 0, .012, .011, q * .5);
      if (diseno === 'turbina') for (let i = 0; i < 9; i++) rad(i / 9 * TAU, 0, .016, .014, .5);
      if (diseno === 'acero') { const s = new T.Shape(); s.absarc(0, 0, Rr - .012, 0, TAU); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, q = new T.Path(); q.absarc(Math.cos(a) * Rr * .72, Math.sin(a) * Rr * .72, Rr * .115, 0, TAU, true); s.holes.push(q); } poner(g, extruir(s, .01), M, 0, 0, z - .01); }
      cilZ(g, .066, .03, M, 0, 0, z); cilZ(g, .029, .012, mat(0x1c4fb0, .4), 0, 0, z + .02);
      const tu = G.tuercas = grupo(); g.add(tu); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; cilZ(tu, .0085, .02, ACERO(), Math.cos(a) * .049, Math.sin(a) * .049, z + .02, .0085, 6); }
    }
    return G;
  };

  /* ---------- frenos y suspensión (rueda delantera derecha, +z hacia afuera) ---------- */
  const torneado = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#999'; g.fillRect(0, 0, 512, 512); for (let i = 254; i > 60; i -= 1) { const v = 120 + Math.random() * 90 | 0; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 1.4; g.beginPath(); g.arc(256, 256, i, 0, TAU); g.stroke(); } return new T.CanvasTexture(c); })();
  const DISCO = new T.MeshStandardMaterial({ color: 0xc3c7cb, metalness: .95, roughness: .5, roughnessMap: torneado, bumpMap: torneado, bumpScale: .0006, envMap: env, envMapIntensity: 1.3 });
  P.disco = () => { const g = grupo(); for (const z of [-.009, .009]) cilZ(g, .14, .007, DISCO, 0, 0, z, .14, 64); cilZ(g, .13, .012, OSCURO(), 0, 0, 0); cilZ(g, .072, .034, mat(0x8b9098, .5, .7), 0, 0, .024); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = i % 2 ? .098 : .12; cilZ(g, .0045, .027, mat(0x15171a, .8), Math.cos(a) * r, Math.sin(a) * r, 0, .0045, 8); } return g; };
  P.pastilla = (esp = .011, vieja = false) => { const g = grupo(); const a = poner(g, extruir(sector(.088, .138, Math.PI, .95), .005, .001), mat(vieja ? 0x5a4a42 : 0x1c4fb0, .6, .3), 0, 0, 0); const b = poner(g, extruir(sector(.09, .135, Math.PI, .86), esp, .001), mat(vieja ? 0x3b3633 : 0x8d8278, .95), 0, 0, -(.0025 + esp / 2)); a.name = 'placa'; b.name = 'material'; return g; };
  P.mordaza = () => { const g = grupo(), M = mat(0x9c1f17, .42, .3); for (const z of [-.05, .05]) poner(g, extruir(sector(.085, .172, Math.PI, 1.02), .022, .005), M, 0, 0, z); poner(g, extruir(sector(.152, .176, Math.PI, .9), .1, .004), M); for (const a of [-.4, .4]) cilZ(g, .011, .13, ACERO(), -Math.cos(a) * .165, Math.sin(a) * .165, -.01, .011, 6); cilZ(g, .026, .03, OSCURO(), -.122, 0, -.075); return g; };
  P.mangueta = () => { const g = grupo(), M = mat(0x6c737c, .6, .5); cilZ(g, .045, .07, M, 0, 0, -.05); caja(g, .05, .3, .035, M, 0, .02, -.075); caja(g, .13, .04, .03, M, -.07, .02, -.07); cilZ(g, .062, .018, ACERO(), 0, 0, .012); return g; };
  P.amortiguador = () => { const g = grupo(); cil(g, .027, .3, mat(0x20242a, .4, .4), 0, .15, 0); cil(g, .0295, .05, mat(0xffc400, .5), 0, .17, 0); cil(g, .011, .32, mat(0xe4e8ec, .12, .95), 0, .46, 0); cil(g, .068, .012, mat(0x20242a, .4, .4), 0, .285, 0); caja(g, .05, .09, .05, mat(0x20242a, .4, .4), 0, .02, 0); return g; };
  P.espiral = (al = .28, r = .06) => { const p = []; for (let i = 0; i <= 150; i++) { const a = i / 150 * 6 * TAU; p.push(new T.Vector3(Math.cos(a) * r, i / 150 * al, Math.sin(a) * r)); } const g = grupo(); poner(g, new T.TubeGeometry(new T.CatmullRomCurve3(p), 220, .0072, 8), mat(0x2563d6, .35, .3)); return g; };
  P.copela = () => { const g = grupo(); cil(g, .072, .018, mat(0x2b2f35, .5, .4), 0, 0, 0); cil(g, .042, .03, CAUCHO(), 0, .018, 0); for (let i = 0; i < 3; i++) cil(g, .005, .04, ACERO(), Math.cos(i * 2.094) * .054, .028, Math.sin(i * 2.094) * .054); return g; };
  P.tijera = () => { const s = new T.Shape(); s.moveTo(-.022, 0); s.lineTo(-.17, -.3); s.lineTo(-.12, -.32); s.quadraticCurveTo(0, -.15, .12, -.32); s.lineTo(.17, -.3); s.lineTo(.022, 0); s.closePath(); const g = grupo(), k = poner(g, extruir(s, .022, .004), mat(0x3a4049, .5, .5)); k.rotation.x = Math.PI / 2; for (const x of [-.145, .145]) { const b = cil(g, .026, .05, CAUCHO(), x, 0, -.31); b.rotation.z = Math.PI / 2; } return g; };
  P.rotula = () => { const g = grupo(); poner(g, new T.SphereGeometry(.021, 20, 14), CAUCHO()); cil(g, .008, .055, ACERO(), 0, .03, 0); cil(g, .025, .012, ACERO(), 0, -.014, 0); return g; };
  P.terminal = () => { const g = grupo(); poner(g, new T.SphereGeometry(.018, 18, 12), CAUCHO()); const b = cil(g, .009, .3, ACERO(), 0, 0, -.16); b.rotation.x = Math.PI / 2; const t = cil(g, .014, .05, OSCURO(), 0, 0, -.1, .014, 6); t.rotation.x = Math.PI / 2; return g; };
  P.bieleta = () => { const g = grupo(); cil(g, .006, .2, ACERO(), 0, .1, 0); for (const y of [0, .2]) poner(g, new T.SphereGeometry(.014, 14, 10), CAUCHO(), 0, y, 0); return g; };
  P.esquina = medida => { // conjunto completo de una esquina
    const g = grupo(), a = (n, o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); o.name = n; g.add(o); return o; };
    a('mangueta', P.mangueta()); a('disco', P.disco()); a('mordaza', P.mordaza());
    a('viejaAfuera', P.pastilla(.003, true), 0, 0, .0205); const vi = a('viejaAdentro', P.pastilla(.003, true), 0, 0, -.0205); vi.rotation.y = Math.PI; vi.scale.x = -1;
    a('nuevaAfuera', P.pastilla(.011), 0, 0, .0265); const ni = a('nuevaAdentro', P.pastilla(.011), 0, 0, -.0265); ni.rotation.y = Math.PI; ni.scale.x = -1;
    a('amortiguador', P.amortiguador(), 0, .11, -.1); a('espiral', P.espiral(), 0, .405, -.1); a('copela', P.copela(), 0, .7, -.1); a('tijera', P.tijera(), 0, -.155, -.075); a('rotula', P.rotula(), 0, -.15, -.075); a('terminal', P.terminal(), -.13, .02, -.075); a('bieleta', P.bieleta(), .07, .12, -.13);
    const r = P.rueda({ medida, rin: 16, marca: true }); const t = r.tuercas; r.aro.remove(t); a('llanta', r, 0, 0, .07); a('tuercas', t, 0, 0, .07); return g;
  };

  /* ---------- motor, lubricación y batería ---------- */
  P.motor = () => { const g = grupo(), a = (n, y = 0) => { const k = grupo(); k.name = n; k.position.y = y; g.add(k); return k; }, GR = mat(0x7e868f, .5, .55);
    const b = a('bloque'); for (const z of [-.13, .13]) caja(b, .52, .2, .018, GR, 0, 0, z); for (const x of [-.26, .26]) caja(b, .018, .2, .278, GR, x, 0, 0); caja(b, .5, .012, .26, OSCURO(), 0, -.09, 0); for (let i = 0; i < 6; i++) caja(b, .01, .16, .02, OSCURO(), -.21 + i * .084, 0, .145);
    const p = a('pistones'); for (let i = 0; i < 4; i++) { const k = grupo(); k.position.x = -.18 + i * .12; p.add(k); cil(k, .046, .055, ACERO(), 0, .03, 0); for (const y of [.04, .048]) cil(k, .0465, .003, OSCURO(), 0, y, 0); caja(k, .018, .1, .014, OSCURO(), 0, -.045, 0); }
    const c = a('culata', .16); caja(c, .52, .09, .26, mat(0x9aa2ab, .45, .6)); for (let i = 0; i < 4; i++) { const q = cil(c, .026, .06, OSCURO(), -.18 + i * .12, 0, -.15); q.rotation.x = Math.PI / 2; }
    const v = a('tapa', .235); caja(v, .5, .05, .22, mat(0x1c4fb0, .4, .3)); cil(v, .024, .03, mat(0xffc400, .5), .16, .04, 0);
    const u = a('bujias', .28); for (let i = 0; i < 4; i++) { const k = P.bujia(); k.position.set(-.18 + i * .12, 0, 0); u.add(k); }
    const s = a('carter', -.14); caja(s, .5, .07, .24, mat(0x23272d, .5, .4)); caja(s, .24, .05, .2, mat(0x23272d, .5, .4), -.1, -.055, 0);
    const z = a('correa'); for (const [y, x, r] of [[-.06, .3, .06], [.13, .3, .032], [.06, .3, .025]]) { const q = cil(z, r, .03, ACERO(), x, y, y > .1 ? .12 : y > 0 ? -.09 : 0); q.rotation.z = Math.PI / 2; } const cu = new T.CatmullRomCurve3([[-.12, 0], [-.06, .062], [.1, .152], [.162, .13], [.13, .09], [.07, -.115], [0, -.06], [-.09, -.05]].map(([y, w]) => new T.Vector3(.3, y, w)), true); poner(z, new T.TubeGeometry(cu, 80, .007, 6, true), CAUCHO());
    const al = a('alternador'); const q = cil(al, .058, .1, ACERO(), .2, .13, .2); q.rotation.z = Math.PI / 2; for (let i = 0; i < 4; i++) { const w = cil(al, .0595, .006, OSCURO(), .165 + i * .022, .13, .2); w.rotation.z = Math.PI / 2; }
    const f = a('filtro'); const fi = P.filtro(); fi.scale.setScalar(.9); fi.rotation.x = Math.PI / 2; fi.position.set(-.12, -.03, .15); f.add(fi); return g; };
  P.bujia = () => { const g = grupo(); cil(g, .009, .05, mat(0xf4f5f6, .3), 0, .05, 0); cil(g, .013, .016, ACERO(), 0, .02, 0, .013, 6); cil(g, .008, .035, ACERO(), 0, -.005, 0); cil(g, .004, .014, ACERO(), 0, .08, 0); return g; };
  P.filtro = () => { const g = grupo(); cil(g, .042, .1, mat(0x1c4fb0, .4, .2), 0, .05, 0); cil(g, .0425, .03, mat(0xffc400, .5), 0, .055, 0); for (let i = 0; i < 14; i++) caja(g, .004, .022, .086, mat(0x163f8d, .4, .2), 0, .09, 0).rotation.y = i / 14 * Math.PI; cil(g, .043, .006, ACERO(), 0, 0, 0); return g; };
  P.filtroAire = () => { const g = grupo(); caja(g, .26, .04, .18, mat(0x20242a, .7)); for (let i = 0; i < 20; i++) caja(g, .006, .05, .15, mat(0xf0e2b8, .9), -.114 + i * .012, .003, 0); return g; };
  P.aceite = (c = 0xffc400) => { const g = grupo(), s = new T.Shape(); s.moveTo(-.09, 0); s.lineTo(.09, 0); s.lineTo(.09, .2); s.quadraticCurveTo(.09, .255, .03, .27); s.lineTo(-.03, .27); s.quadraticCurveTo(-.09, .25, -.09, .2); const q = new T.Path(); q.moveTo(.045, .14); q.lineTo(.07, .14); q.lineTo(.07, .2); q.lineTo(.045, .215); q.closePath(); s.holes.push(q); poner(g, extruir(s, .07, .012), mat(0x1b1f25, .35, .1)); cil(g, .022, .035, mat(c, .4), -.03, .29, 0); caja(g, .12, .1, .002, mat(c, .5), -.02, .09, .049); caja(g, .12, .022, .003, mat(0x1c4fb0, .5), -.02, .1, .0495); return g; };
  P.bateria = () => { const g = grupo(), a = (n, y = 0) => { const k = grupo(); k.name = n; k.position.y = y; g.add(k); return k; };
    const c = a('caja'), M = mat(0x1b1f25, .45); for (const z of [-.084, .084]) caja(c, .25, .15, .005, M, 0, .075, z); for (const x of [-.123, .123]) caja(c, .005, .15, .17, M, x, .075, 0); caja(c, .25, .005, .17, M, 0, .003, 0); caja(c, .2, .07, .002, mat(0x1c4fb0, .5), 0, .08, .0875); caja(c, .2, .018, .003, mat(0xffc400, .5), 0, .055, .0878);
    const p = a('placas'); for (let i = 0; i < 24; i++) caja(p, .003, .12, .15, i % 2 ? mat(0x6d4a35, .8, .1) : mat(0x8f979f, .6, .4), -.112 + i * .0097, .07, 0);
    const s = a('separadores'); for (let i = 0; i < 5; i++) caja(s, .003, .135, .16, mat(0xf0f2f4, .6), -.082 + i * .041, .075, 0);
    const t = a('tapa', .152); caja(t, .252, .02, .172, mat(0x272c33, .45)); for (let i = 0; i < 6; i++) cil(t, .01, .006, mat(0x11151a, .6), -.09 + i * .036, .012, .03);
    const b = a('bornes', .165); cil(b, .0095, .03, ACERO(), -.09, .012, -.05, .011); cil(b, .0085, .03, ACERO(), .09, .012, -.05, .01); caja(b, .04, .003, .034, mat(0xc22a1e, .5), -.09, 0, -.05); caja(b, .04, .003, .034, mat(0x15181d, .5), .09, 0, -.05); return g; };

  return P;
}
