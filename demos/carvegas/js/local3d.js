/* Modelo 3D del local. Exterior según las fotos; medidas y distribución interior aproximadas.
   Ejes: la esquina está en (-13, 10). Frente z=10: Calle 38 Sur. Costado x=-13: la avenida. */
{
  const lienzo = document.getElementById('local3d'), T = window.THREE, texto = document.getElementById('zona');
  const ZONAS = [
    ['fachada', 'Fachada', '', [0, 2.2, 0], 45, -.78, 1.27, true],
    ['dentro', 'Por dentro', 'Gira y toca un puesto. Distribución de referencia.', [0, .5, 0], 39, -.5, .78, false],
    ['plano', 'Desde arriba', 'Plano de los puestos de trabajo.', [0, 0, 0], 41, 0, .04, false],
    ['ingreso', 'Ingreso', '', [-1.6, .4, 2.6], 34, -.32, .82, false],
    ['alineacion', 'Alineación y balanceo', '', [-8.6, 1, 5.2], 12, -.7, .95, false],
    ['llantas', 'Llantas y rines', '', [8.4, 1.1, 4.4], 12, -.35, 1.05, false],
    ['suspension', 'Frenos y suspensión', '', [-1.6, 1.6, 4.6], 11, .35, 1.1, false],
    ['lubricacion', 'Lubricación', '', [-8.2, .8, -5], 11, .4, .95, false],
    ['mecanica', 'Mecánica', '', [-3, .8, -5.2], 11, .3, .95, false],
    ['escaner', 'Escáner', '', [.2, 1, -3.8], 7, .3, 1.05, false],
    ['baterias', 'Baterías', '', [2.6, 1, -8.4], 7, .1, 1.05, false],
    ['pintura', 'Tonería y pintura', '', [8.6, 1, -5.6], 12, -.4, .95, false]
  ];
  const cajaZ = document.getElementById('zonas');
  cajaZ.innerHTML = ZONAS.map(z => `<button type="button" data-z="${z[0]}" aria-pressed="${z[0] === 'fachada'}">${z[1]}</button>`).join('');

  if (T && T.ColorManagement) T.ColorManagement.legacyMode = false;
  let R = null;
  try { R = T && new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }); } catch (e) {}
  if (!R) { lienzo.parentElement.innerHTML = '<img src="img/fachada.jpg" alt="Fachada de CarVegas" style="width:100%;height:100%;object-fit:cover">'; cajaZ.hidden = true; document.dispatchEvent(new Event('local-sin3d')); }
  else {
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .15, 260), local = new T.Group();
    /* Partes que se ocultan por separado: cada pared se quita cuando queda entre la cámara y los puestos */
    const techo = new T.Group(), alto = new T.Group(), afuera = new T.Group(), frente = new T.Group(), costado = new T.Group(), derecha = new T.Group(), fondo = new T.Group(), zocalo = new T.Group();
    S.add(local, techo, alto, afuera, frente, costado, derecha, fondo, zocalo);
    S.add(new T.HemisphereLight(0xe6f0ff, 0x8a8780, 1.05));
    const sol = new T.DirectionalLight(0xfff3dc, 1.9); sol.position.set(-22, 34, 26); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 100 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .04; S.add(sol);

    const P = crearPiezas(T, R);
    const mats = {}, mat = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new T.MeshStandardMaterial({ color: c, roughness: .75, ...o });
    const N = 0x15181d, AZ = 0x1c4fb0, AM = 0xf5b700, GR = 0x8b929b, BL = 0xf2f4f6;
    const malla = (g, m, x, y, z, p = local) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; p.add(k); return k; };
    const caja = (w, h, d, c, x, y, z, p, o) => malla(new T.BoxGeometry(w, h, d), mat(c, o), x, y, z, p);
    const cil = (r, h, c, x, y, z, p, o) => malla(new T.CylinderGeometry(r, r, h, 20), mat(c, o), x, y, z, p);
    const letrero = (w, h, dibujo, x, y, z, ry = 0, p = local) => { const c = document.createElement('canvas'), e = Math.min(80, 2048 / w); c.width = w * e; c.height = h * e; const g = c.getContext('2d'); g.scale(e, e); g.textAlign = 'center'; g.textBaseline = 'middle'; dibujo(g, w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true })); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m; };
    const F = (t, f = 'Poppins,Arial,sans-serif') => `700 ${t}px ${f}`;
    const escribir = (g, s, x, y, max, tam, col) => { g.font = F(tam); g.fillStyle = col; const w = g.measureText(s).width; if (w > max) g.font = F(tam * max / w); g.fillText(s, x, y); };

    /* suelo, calles y cruces */
    const base = malla(new T.CylinderGeometry(27, 27, .8, 96), mat(0x3b4048), 0, -.62, 0); base.castShadow = false;
    const plano = (w, d, c, x, z, y = -.2) => { const m = caja(w, .04, d, c, x, y, z); m.castShadow = false; return m; };
    caja(29.6, .3, 23.6, 0xa9adb2, 0, -.1, 0); caja(26, .1, 20, 0x6d737b, 0, .04, 0);
    for (let i = 0; i < 9; i++) { plano(.55, 2.2, BL, -11.5 + i * 1.15, 14.2); }
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) plano(.7, .7, BL, -20.6 + i * 1.05, 6.2 + j * 1.1 + (i % 2) * .5, -.17);
    plano(5.8, 4.4, AZ, -18.4, 7.4, -.2);
    for (const a of [.8, -.8]) { const l = plano(6.5, .22, AM, -17.6, 15.2); l.rotation.y = a; }

    /* muros, columnas y cerramientos */
    caja(26, 5, .3, 0x4a525e, 0, 2.5, -9.85, fondo); caja(.3, 5, 20, 0x4a525e, 12.85, 2.5, 0, derecha);
    for (const z of [-9.85, 9.85]) caja(26, .3, .3, N, 0, .2, z, zocalo); for (const x of [-12.85, 12.85]) caja(.3, .3, 20, N, x, .2, 0, zocalo);
    for (const [x, z] of [[-12.7, 9.7], [4.9, 9.7], [12.7, 9.7], [-12.7, .5], [-12.7, -9.7]]) caja(.55, 5, .55, N, x, 2.5, z, z > 9 ? frente : costado);
    caja(7.6, 3.1, .3, AM, 8.8, 1.55, 9.85, frente); caja(7.6, 1.8, .34, AZ, 8.8, 4, 9.86, frente); caja(.5, 2.2, .1, 0x31373f, 5.6, 1.2, 10.05, frente);
    caja(.3, 5, 3, AZ, -12.86, 2.5, -8.2, costado); caja(.3, 5, 7.2, N, -12.86, 2.5, -3.2, costado);
    for (let i = 0; i < 24; i++) caja(.06, 3.4, .06, 0x2c323a, -13.03, 1.8, -6.6 + i * .29, costado);
    letrero(7.4, .8, (g, w, h) => escribir(g, 'ALINEACIÓN · BALANCEO · LUBRICACIÓN · SCANNER', w / 2, h / 2, w - .4, .5, '#15181d'), 8.8, .75, 10.02, 0, frente);
    letrero(7.5, 1.75, (g, w) => { g.fillStyle = '#1c4fb0'; g.fillRect(0, 0, w, 2); escribir(g, '¡COMUNÍCATE CON NOSOTROS!', w / 2, .45, w - .6, .55, '#fff'); escribir(g, 'WhatsApp 312 732 8917', w / 2, 1, w - 1, .42, '#fff'); escribir(g, '604 622 1884 · @carvegasenvigado', w / 2, 1.42, w - 1, .32, '#fff'); }, 8.8, 4, 10.05, 0, frente);
    letrero(15.6, 1.3, (g, w) => { g.fillStyle = '#59616c'; g.fillRect(0, 0, w, 2); g.fillStyle = '#1c4fb0'; g.fillRect(0, 0, 5.4, 2); escribir(g, 'NUESTROS SERVICIOS', 2.7, .65, 4.6, .5, '#fff'); escribir(g, 'CUIDA TU MOTOR', 10.4, .38, 9, .5, '#fff'); escribir(g, '¡CAMBIA TU ACEITE HOY!  312 732 8917', 10.4, .92, 9.4, .44, '#ffc400'); }, -13.1, 4.1, 1.6, -Math.PI / 2, costado);

    /* cornisa acanalada con el aviso */
    caja(27, 3.2, .4, N, 0, 6.4, 10.2, alto); caja(.4, 3.2, 21, N, -13.2, 6.4, 0, alto); caja(.4, 3.2, 21, N, 13.2, 6.4, 0, alto); caja(27, 3.2, .4, N, 0, 6.4, -10.2, alto);
    const ribs = new T.InstancedMesh(new T.BoxGeometry(.13, 3.2, .13), mat(0x262b32), 122), dm = new T.Object3D(); let k = 0;
    for (let i = 0; i < 68; i++) { dm.position.set(-13.4 + i * .4, 6.4, 10.43); dm.updateMatrix(); ribs.setMatrixAt(k++, dm.matrix); }
    for (let i = 0; i < 54; i++) { dm.position.set(-13.43, 6.4, -10.4 + i * .39); dm.updateMatrix(); ribs.setMatrixAt(k++, dm.matrix); }
    alto.add(ribs);
    const aviso = lista => (g, w) => { const c = lista.izq ? 5.5 : w - 5; escribir(g, 'CARVEGAS', c, .85, 7.4, 1.35, '#fff'); g.fillStyle = '#1c4fb0'; g.beginPath(); g.arc(c - 2.3, 1.82, .3, Math.PI / 2, Math.PI * 1.5); g.arc(c + 2.3, 1.82, .3, -Math.PI / 2, Math.PI / 2); g.fill(); escribir(g, 'SERVICIO AUTOMOTRIZ', c, 1.84, 4.4, .42, '#fff'); escribir(g, lista.t, w / 2, 2.62, w - 1, .62, '#fff'); };
    const nombres = ['LLANTAS', 'BATERÍAS', 'MECÁNICA', 'ESCÁNER', 'FRENOS', 'SUSPENSIÓN', 'BALANCEO', 'ALINEACIÓN', 'LUBRICACIÓN'];
    const avisos = () => [letrero(26, 3.1, aviso({ izq: true, t: nombres.join(' · ') }), 0, 6.4, 10.53, 0, alto), letrero(20.4, 3.1, aviso({ t: nombres.slice().reverse().join(' · ') }), -13.53, 6.4, 0, -Math.PI / 2, alto)];
    let puestos = avisos();

    /* techo, se quita para ver por dentro */
    caja(26.4, .18, 20.4, 0x4a515b, 0, 7.2, 0, techo); for (let i = -2; i < 3; i++) caja(1.1, .06, 15, 0xcfe3f7, i * 5, 7.32, 0, techo);
    for (const x of [-9, -3, 3, 9]) for (const z of [-5, 1, 7]) caja(2.4, .08, .16, 0xffffff, x, 4.75, z, techo, { emissive: 0xffffff, emissiveIntensity: 1 });

    /* vecinos y árboles */
    caja(9, 7.2, 5.5, 0x9a5540, 5, 3.4, -13.4, afuera); caja(9.5, .3, 6, 0x4d3026, 5, 7.1, -13.4, afuera); for (const x of [2.4, 5, 7.6]) caja(1.3, 1.4, .1, 0x222831, x, 5.9, -10.62, afuera);
    caja(5, 6.4, 7, 0xa65f47, 16.6, 3, -4, afuera); for (const z of [-6, -3]) caja(1.2, 1.2, .1, 0x222831, 16.6, 4.4, z, afuera);
    const palma = (x, z, h) => { cil(.16, h, 0x8a7a66, x, h / 2 - .2, z, afuera); for (let i = 0; i < 9; i++) { const g = new T.Group(); g.position.set(x, h - .2, z); g.rotation.y = i * .7; const a = malla(new T.ConeGeometry(.34, 2.6, 4), mat(0x2f6b35), 0, .1, 1.1, g); a.rotation.x = 1.9; a.scale.z = .3; afuera.add(g); } };
    palma(-17, -11, 7); palma(-19.6, -7, 5.6); palma(-14.6, -15.5, 6.4);
    cil(.17, 9, 0x8d8f91, -17, 4.3, -3, afuera); caja(2, .12, .12, 0x55595e, -17.8, 8.7, -3, afuera); cil(.09, 4, AM, -10.4, 1.8, 12.2, afuera); caja(.45, 1.1, .4, N, -10.4, 4, 12.2, afuera);

    /* une las mallas quietas que comparten material: menos trabajo para el celular */
    function fundir(raiz) {
      raiz.updateMatrixWorld(true); const inv = new T.Matrix4().copy(raiz.matrixWorld).invert(), lotes = {}, vv = new T.Vector3(), M = new T.Matrix4(), NM = new T.Matrix3(), nuevas = [];
      const ver = o => { for (const c of o.children) { if (c.userData.din) continue; if (c.isMesh && !c.isInstancedMesh && !c.material.map) (lotes[c.material.uuid + c.castShadow + c.receiveShadow] ||= []).push(c); ver(c); } }; ver(raiz);
      for (const k in lotes) { const l = lotes[k]; if (l.length < 2) { nuevas.push(l[0]); continue; } const pos = [], nor = [];
        for (const m of l) { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position, n = g.attributes.normal; M.multiplyMatrices(inv, m.matrixWorld); NM.getNormalMatrix(M); for (let i = 0; i < p.count; i++) { vv.fromBufferAttribute(p, i).applyMatrix4(M); pos.push(vv.x, vv.y, vv.z); vv.fromBufferAttribute(n, i).applyMatrix3(NM).normalize(); nor.push(vv.x, vv.y, vv.z); } m.parent.remove(m); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); const u = new T.Mesh(g, l[0].material); u.castShadow = l[0].castShadow; u.receiveShadow = l[0].receiveShadow; raiz.add(u); nuevas.push(u); }
      return nuevas;
    }

    /* vehículos */
    const auto = (c, x, y, z, r = 0, tipo = 'sedan', p0 = local) => {
      const g = P.auto(c, tipo), u = g.userData; u.hueco.userData.din = u.capo.userData.din = true; u.ruedas.forEach(q => { q.e.userData.din = true; fundir(q.s); });
      const vano = new T.Group(); vano.userData.din = true; const mo = P.motor(); mo.rotation.y = Math.PI / 2; mo.position.set(1.42, .68, 0); fundir(mo); vano.add(u.hueco, mo); vano.visible = false; u.hueco.visible = true; g.add(vano); u.vano = vano;
      u.casco = fundir(g).filter(m => m.parent === g); u.abrir = k => { u.capo.visible = vano.visible = k > .02; u.capo.rotation.z = k * 1.05; };
      g.position.set(x, y, z); g.rotation.y = r; p0.add(g); return g;
    };
    const autos = {};
    /* alineación y balanceo */
    for (const z of [3.84, 5.36]) caja(5.6, .22, .62, AZ, -8.6, .55, z); for (const x of [-11.3, -5.9]) for (const z of [3.1, 6.1]) caja(.24, .95, .24, AM, x, .55, z); autos.alineacion = auto(0x8d959e, -8.6, .66, 4.6, 0, 'suv');
    caja(.7, 1, .55, 0x2b3038, -5.5, .6, 8.2); caja(.12, .7, .12, 0x2b3038, -5.5, 1.4, 8.1); caja(.8, 1.1, .75, AZ, -9.9, .65, 8.3); caja(.84, .08, .8, N, -9.9, 1.22, 8.3); caja(.1, .75, .1, N, -10.2, 1.6, 8.05); const eje = cil(.035, .5, GR, -9.4, 1.0, 8.3); eje.rotation.z = Math.PI / 2;
    /* elevador de dos columnas */
    for (const z of [2.9, 6.3]) { caja(.42, 3.6, .36, AZ, -1.6, 1.85, z); caja(.5, .1, .7, 0x2b3038, -1.6, .14, z); caja(1.8, .1, .14, GR, -1.6, 1.86, z > 4 ? 5.35 : 3.85); caja(.14, .1, .9, GR, -1.6, 1.86, z > 4 ? 5.8 : 3.4); } autos.suspension = auto(0xb3261e, -1.6, 1.6, 4.6); caja(.8, .9, .5, 0xb3261e, -4, .55, 6.8); for (let i = 0; i < 4; i++) caja(.7, .015, .02, 0xe2e6ea, -4, .28 + i * .2, 7.06);
    /* lubricación */
    for (const x of [-11.9, -11.1, -10.3]) cil(.34, 1, x === -11.1 ? AM : AZ, x, .6, -9); caja(3.2, .1, .6, GR, -7, 1.6, -9.4); for (let i = 0; i < 9; i++) { const b = P.aceite([0xffc400, 0x3a82f0, 0xd8dde2][i % 3]); b.position.set(-8.3 + i * .33, 1.66, -9.4); b.scale.setScalar(1.25); local.add(b); }
    /* mecánica */
    caja(4.4, .12, .9, 0xb98a55, -2.6, 1, -9.2); for (const x of [-4.6, -.6]) caja(.12, 1, .8, GR, x, .5, -9.2); caja(4.4, 1.3, .06, 0x3a4657, -2.6, 2.2, -9.64); for (let i = 0; i < 12; i++) caja(.07, .5 + (i % 3) * .16, .05, 0xd5dae0, -4.4 + i * .33, 2.2, -9.56); caja(.9, 1, .55, 0xb3261e, -5, .6, -8.6);
    for (const x of [-1.62, -.98]) { caja(.07, .72, .07, AZ, x, .46, -4.3); caja(.07, .07, .8, AZ, x, .13, -4.3); } caja(.72, .06, .3, AZ, -1.3, .82, -4.3);
    /* escáner */
    caja(.7, .9, .5, AZ, .6, .6, -3.6); caja(.74, .05, .54, N, .6, 1.07, -3.6); caja(.08, .3, .08, N, .6, 1.2, -3.68); caja(.94, .62, .06, N, .6, 1.55, -3.66);
    /* baterías */
    for (const y of [.5, 1.3, 2.1]) { caja(3.2, .08, .6, GR, 2.9, y, -9.4); for (let i = 0; i < 6; i++) { const b = P.bateria(); b.remove(b.getObjectByName('placas'), b.getObjectByName('separadores')); b.scale.setScalar(1.6); b.position.set(1.6 + i * .5, y + .05, -9.35); local.add(b); } } caja(1.5, .08, .8, 0xb98a55, 2.6, .92, -7.9); for (const x of [2, 3.2]) caja(.08, .85, .7, GR, x, .5, -7.9);
    /* llantas y rines */
    const nivel = (m, rin, y, n) => { const d = medir(m, rin), Ro = d.total / 2000, Rr = rin * .0127, w = d.ancho / 1000, g = new T.LatheGeometry([[Rr, -.42], [Rr + (Ro - Rr) * .5, -.51], [Ro - .01, -.42], [Ro, -.35], [Ro, .35], [Ro - .01, .42], [Rr + (Ro - Rr) * .5, .51], [Rr, .42], [Rr, -.42]].map(q => new T.Vector2(q[0], q[1] * w)), 28), I = new T.InstancedMesh(g, mat(0x202225, { roughness: .92, side: T.DoubleSide }), n), o = new T.Object3D(); for (let i = 0; i < n; i++) { o.position.set(12.25, y + Ro, 1.9 + i * (5.9 / n)); o.rotation.set(Math.PI / 2, 0, .12); o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.castShadow = I.receiveShadow = true; local.add(I); };
    [['175/70', 13, 21], ['205/55', 16, 19], ['235/60', 18, 17]].forEach(([m, q, n], i) => { const y = .35 + i * .95; caja(.5, .05, 6.4, AZ, 12.25, y, 4.9); nivel(m, q, y + .03, n); }); for (const z of [1.7, 8.1]) for (const x of [12.02, 12.48]) caja(.05, 2.9, .05, AZ, x, 1.5, z);
    caja(6.2, 1.5, .08, 0x20252c, 8.3, 1.5, .75); for (const x of [5.5, 11.1]) caja(.1, .8, .5, 0x20252c, x, .45, .75); RINES.forEach(([k], i) => { const q = P.rueda({ rin: 17, medida: '225/45', diseno: k, goma: false, color: [0xb9bfc7, 0x2c3036, 0xd8dce0, 0x9a7b4a, 0x5a616a][i] }); q.position.set(6.1 + i * 1.1, 1.5, .87); local.add(q); });
    for (let i = 0; i < 4; i++) { const t = P.rueda({ medida: '185/60', rin: 14, aro: false, marca: false }); t.rotation.x = Math.PI / 2; t.position.set(5.4, .2 + i * .19, 7.9); local.add(t); }
    caja(.8, .75, .8, 0xb3261e, 10.4, .47, 7.2); cil(.38, .06, GR, 10.4, .88, 7.2); caja(.12, 1.7, .12, 0xb3261e, 10.4, 1, 6.75); caja(.08, .08, .6, GR, 10.4, 1.8, 6.95);
    cil(.52, .12, N, 7.6, .16, 5.2); cil(.12, .62, 0x20252c, 7.6, .5, 5.2);
    /* cabina de pintura */
    const vid = { transparent: true, opacity: .2, roughness: .1 }; for (const [w, d, x, z] of [[7, .08, 8.7, -2.6], [.08, 6.6, 5.2, -5.9]]) { const q = caja(w, 2.8, d, 0xcfe6ff, x, 1.5, z, local, vid); q.castShadow = false; q.userData.din = true; } for (const [x, z] of [[5.2, -2.6], [12.2, -2.6], [5.2, -9.2]]) caja(.16, 2.9, .16, BL, x, 1.5, z); autos.pintura = auto(0x2a63cf, 8.8, .1, -5.8, 0, 'hatch'); for (let i = 0; i < 4; i++) cil(.16, .36, [AZ, AM, 0xb3261e, BL][i], 11 + i * .4, .28, -8.9);
    /* afuera */
    auto(0xf4f5f7, 8.4, -.2, 13, 0, 'hatch', afuera);

    /* puestos marcados en el piso: [x, z, ancho, fondo] */
    const PUESTOS = { ingreso: [2.9, 5.4, 2.6, 5], alineacion: [-8.6, 5.55, 7.4, 7.3], suspension: [-1.6, 4.6, 5.6, 5.4], lubricacion: [-9, -5.8, 6.4, 7.2], mecanica: [-2.9, -5.8, 5.2, 7.2], escaner: [.75, -3.6, 1.7, 2.2], baterias: [2.6, -8.3, 4.2, 2.6], llantas: [8.6, 4.8, 7.8, 8.6], pintura: [8.7, -5.9, 7.2, 6.8] };
    const pisos = {};
    for (const id in PUESTOS) { const [x, z, w, d] = PUESTOS[id]; const m = pisos[id] = new T.Mesh(new T.BoxGeometry(w, .02, d), new T.MeshStandardMaterial({ color: 0x858c95, roughness: .9 })); m.userData.din = true; m.position.set(x, .1, z); m.receiveShadow = true; local.add(m);
      for (const q of [-1, 1]) { caja(w, .03, .1, AM, x, .115, z + q * d / 2).castShadow = false; caja(.1, .03, d, AM, x + q * w / 2, .115, z).castShadow = false; } }
    /* mecánicos, para dar escala */
    const persona = (x, z, r, c = AZ) => { const g = new T.Group(); g.position.set(x, .1, z); g.rotation.y = r; local.add(g); for (const q of [-.12, .12]) cil(.1, .82, 0x222a36, q, .41, 0, g); const t = cil(.23, .66, c, 0, 1.13, 0, g); t.scale.z = .7; for (const q of [-.29, .29]) { const b = cil(.065, .62, c, q, 1.12, .12, g); b.rotation.x = -.5; } malla(new T.SphereGeometry(.15, 16, 12), mat(0xb98262), 0, 1.65, 0, g); malla(new T.SphereGeometry(.16, 16, 8, 0, 6.3, 0, 1.5), mat(N), 0, 1.68, 0, g); };
    persona(-4.7, 8.6, -2.4); persona(-3.2, 7, 2.6); persona(-6.1, -4.6, -1.6); persona(-.4, -6.2, -1); persona(9.5, 7.9, 1.2); persona(6.2, -4, 1.2, BL); persona(1.2, 6.6, 1.4);
    [local, frente, costado, derecha, fondo, alto, techo, afuera, zocalo].forEach(fundir);

    /* nombres flotantes: de los puestos o de las piezas del módulo abierto */
    const cajaE = document.getElementById('etiquetas'), CORTO = { alineacion: 'Alineación', suspension: 'Frenos y susp.', llantas: 'Llantas', pintura: 'Pintura' }, ALTO = { alineacion: 2.8, suspension: 3.9, baterias: 2.9, llantas: 2.6, pintura: 3.1, ingreso: 1.9 };
    const boton = (t, f) => { const b = document.createElement(f ? 'button' : 'span'); if (f) { b.type = 'button'; b.onclick = f; } b.textContent = t; cajaE.append(b); return b; };
    const etiquetas = ZONAS.filter(z => PUESTOS[z[0]]).map(z => ({ b: boton(CORTO[z[0]] || z[1], () => window.irAZona(z[0])), p: new T.Vector3(PUESTOS[z[0]][0], ALTO[z[0]] || 2.2, PUESTOS[z[0]][1]) }));
    let notas = []; const punto = new T.Vector3();
    function rotular() {
      const ver = activo === 'dentro' || activo === 'plano'; etiquetas.forEach(e => e.b.hidden = !ver); const lista = ver ? etiquetas : notas; cajaE.hidden = !lista.length; if (!lista.length) return; const hechos = [], alto = ver ? 34 : 30;
      lista.map(e => { if (e.p) punto.copy(e.p); else e.o.getWorldPosition(punto); if (e.dy) punto.y += e.dy; if (activo === 'plano') punto.y = 0; punto.project(cam); return { e, x: (punto.x + 1) / 2 * W, y: (1 - punto.y) / 2 * H, w: e.b.offsetWidth / 2 + 3 }; }).sort((a, b) => b.y - a.y).forEach(q => {
        for (let n = 0; n < 9; n++) { const c = hechos.find(o => Math.abs(o.x - q.x) < o.w + q.w && Math.abs(o.y - q.y) < alto); if (!c) break; q.y = c.y - alto; }
        hechos.push(q); q.x = Math.min(W - q.w, Math.max(q.w, q.x)); q.e.b.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-50%)`; });
    }
    /* corte de paredes según hacia dónde mira la cámara */
    let corte = '';
    function cortar() {
      const fuera = activo === 'fachada', s = Math.sin(v.a), c = Math.cos(v.a), m = .12;
      const ver = [fuera || c < -m, fuera || s > m, fuera || s < -m, fuera || c > m], k = fuera + ver.join(); if (k === corte) return; corte = k;
      [frente.visible, costado.visible, derecha.visible, fondo.visible] = ver; techo.visible = alto.visible = afuera.visible = fuera; zocalo.visible = !fuera; R.shadowMap.needsUpdate = true;
    }

    /* cámara */
    const v = { x: 0, y: 2.2, z: 0, r: 45, a: -.78, b: 1.27 }, d = { ...v }; let activo = 'fachada', cerca = 1, visible = true, corre = false, W = 0, H = 0, antes = 0;
    const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, relojes = [];
    function cuadro(ahora) {
      const dt = Math.min(.05, (ahora - antes) / 1000 || .016); antes = ahora; let falta = 0; const k = quieto ? 1 : 1 - Math.pow(.0012, dt);
      for (const c in v) { const q = d[c] - v[c]; v[c] += q * k; falta += Math.abs(q); }
      let vivo = false; for (const f of relojes) if (f(dt)) vivo = true;
      const ancho = (W > 880 ? W * .62 : W) / H, r = v.r * cerca * Math.max(1, 1.45 / ancho) * (v.r > 30 ? 1 : .95);
      cam.position.set(v.x + r * Math.sin(v.b) * Math.sin(v.a), Math.max(.3, v.y + r * Math.cos(v.b)), v.z + r * Math.sin(v.b) * Math.cos(v.a)); cam.lookAt(v.x, v.y, v.z);
      cortar(); R.render(S, cam); rotular(); if ((falta > .002 || vivo) && visible) requestAnimationFrame(cuadro); else corre = false;
    }
    const mover = () => { if (!corre && visible && W) { corre = true; antes = performance.now(); requestAnimationFrame(cuadro); } };
    function medirLienzo() { W = lienzo.clientWidth; H = lienzo.clientHeight; if (!W || !H) return; R.setSize(W, H, false); cam.aspect = W / H; if (W > 880) cam.setViewOffset(W, H, -W * .19, 0, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); if (corre) { cam.lookAt(v.x, v.y, v.z); R.render(S, cam); } else mover(); }
    const camara = ([x, y, z], r, a, b) => { Object.assign(d, { x, y, z, r, a, b }); v.a = Math.atan2(Math.sin(v.a - a), Math.cos(v.a - a)) + a; cerca = 1; mover(); };
    const entrar = document.getElementById('entrar'); entrar.hidden = false; entrar.onclick = () => window.irAZona(activo === 'dentro' ? 'fachada' : 'dentro');
    window.irAZona = id => {
      const z = ZONAS.find(q => q[0] === id); if (!z) return; activo = id; notas.forEach(n => n.b.remove()); notas = []; camara(z[3], z[4], z[5], z[6]);
      for (const q in pisos) pisos[q].material.color.set(q === id ? 0x17356b : 0x858c95); entrar.textContent = z[7] ? 'Entrar al taller' : id === 'dentro' ? 'Salir' : 'Ver todos los puestos'; texto.textContent = z[2]; R.shadowMap.needsUpdate = true;
      cajaZ.querySelectorAll('button').forEach(b => { const s = b.dataset.z === id; b.setAttribute('aria-pressed', s); if (s) cajaZ.scrollTo({ left: b.offsetLeft - cajaZ.clientWidth / 2 + b.offsetWidth / 2, behavior: quieto ? 'auto' : 'smooth' }); });
      window.Modulos && window.Modulos.abrir(id); mover();
    };
    cajaZ.addEventListener('click', e => { const b = e.target.closest('button'); if (b) window.irAZona(b.dataset.z); });
    /* un dedo gira, dos dedos acercan e inclinan */
    const dedos = new Map(); let sep = 0;
    lienzo.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); sep = 0; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {} });
    lienzo.addEventListener('pointermove', e => {
      const p = dedos.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); const n = dedos.size;
      if (n === 1) d.a -= dx * .008;
      if (n === 2) { const [a, b] = [...dedos.values()], s = Math.hypot(a[0] - b[0], a[1] - b[1]); if (sep) zoom(sep / s); sep = s; }
      if (n === 2 || e.pointerType === 'mouse') d.b = Math.min(1.45, Math.max(.04, d.b - dy * .005 / n)); mover();
    });
    for (const n of ['pointerup', 'pointercancel']) lienzo.addEventListener(n, e => { dedos.delete(e.pointerId); sep = 0; });
    const zoom = f => { cerca = Math.min(1.6, Math.max(.4, cerca * f)); if (activo === 'fachada' && cerca < .62) window.irAZona('dentro'); mover(); };
    document.getElementById('mas').onclick = () => zoom(.85); document.getElementById('menos').onclick = () => zoom(1.18);
    const ro = new ResizeObserver(medirLienzo); ro.observe(lienzo);
    const io = new IntersectionObserver(x => { visible = x[0].isIntersecting; mover(); }); io.observe(lienzo);

    /* foto de una pieza para la tienda, con el mismo motor gráfico */
    const foto = (obj, lado = 300, giro = -.55) => { const s = new T.Scene(), c = new T.PerspectiveCamera(28, 1, .01, 50), g = new T.Group(); s.add(new T.HemisphereLight(0xffffff, 0x9a9a9a, 1.1)); const l = new T.DirectionalLight(0xffffff, 1.6); l.position.set(-2, 3, 3); s.add(l); g.add(obj); g.rotation.y = giro; s.add(g); const b = new T.Box3().setFromObject(g), m = b.getCenter(new T.Vector3()), t = b.getSize(new T.Vector3()).length() * 1.12; c.position.set(m.x, m.y + t * .55, m.z + t * 1.75); c.lookAt(m); const pr = R.getPixelRatio(), sh = R.shadowMap.enabled; R.setPixelRatio(1); R.setSize(lado, lado, false); R.render(s, c); const k = document.createElement('canvas'); k.width = k.height = lado; k.getContext('2d').drawImage(lienzo, 0, 0); R.setPixelRatio(pr); if (W) R.setSize(W, H, false); return k; };
    window.Local = { T, R, S, P, local, autos, pisos, camara, mover, fundir, foto, quieto, relojes, zona: () => activo, sombra: () => { R.shadowMap.needsUpdate = true; }, malla, caja, cil, letrero, escribir, notas: l => { notas.forEach(n => n.b.remove()); notas = l.map(n => ({ dy: .09, ...n, b: boton(n.t, n.f) })); mover(); }, repintar: () => { if (W) { R.render(S, cam); mover(); } } };
    R.shadowMap.needsUpdate = true; medirLienzo(); document.dispatchEvent(new Event('local-listo'));
    document.fonts && document.fonts.load('700 40px Poppins').then(() => { puestos.forEach(m => { alto.remove(m); m.material.map.dispose(); }); puestos = avisos(); mover(); }).catch(() => {});
  }
}
