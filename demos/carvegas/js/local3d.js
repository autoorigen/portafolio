/* Taller 3D: carga el modelo hecho en Blender (modelo/), pone materiales y luz, y maneja la cámara.
   Modos: historia (al bajar la página), libre (caminar), mapa (desde arriba) y puesto (módulos).
   Ejes en metros: frente z=10 (Calle 38 Sur), costado x=-13 (avenida), y hacia arriba. */
{
  const $ = id => document.getElementById(id), lienzo = $('local3d'), T = window.THREE, html = document.documentElement;
  const ZONAS = {
    ingreso: ['Recepción', [2.9, 2.3, 5.4]], alineacion: ['Alineación y balanceo', [-8.6, 2.75, 5.2]], llantas: ['Llantas y rines', [8.6, 3, 4.8]], suspension: ['Frenos y suspensión', [-1.6, 4.25, 4.6]],
    lubricacion: ['Zona de lubricantes', [-8.6, 3, -7.4]], mecanica: ['Mecánica', [-2.7, 3, -7.4]], escaner: ['Escáner OBD2', [.75, 2.5, -3.6]], baterias: ['Baterías', [2.9, 2.55, -9]], pintura: ['Zona de pintura', [8.7, 2.5, -5.6]]
  };
  let R = null; try { R = T && new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); } catch (e) {}
  const sin3d = () => { $('escena').classList.add('sin3d'); $('carga').hidden = true; };
  if (!R) sin3d(); else cargar();

  async function cargar() {
    const barra = $('carga-b'), traer = (src, d, h) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); barra.style.width = d + '%'; const t = setInterval(() => { d += (h - d) * .06; barra.style.width = d + '%'; }, 120); s.addEventListener('load', () => clearInterval(t)); });
    const leer = n => new Promise((ok, no) => { const b = atob(window.MODELOS[n]); delete window.MODELOS[n]; const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); new T.GLTFLoader().setMeshoptDecoder(window.MeshoptDecoder).parse(a.buffer, '', ok, no); });
    try { window.MODELOS = {}; await traer('modelo/taller.glb.js', 8, 70); await traer('modelo/carros.glb.js', 70, 88); const t = await leer('taller'); barra.style.width = '94%'; const c = await leer('carros'); barra.style.width = '100%'; await new Promise(r => setTimeout(r, 30)); montar(t.scene, c.scene); $('carga').classList.add('fin'); setTimeout(() => $('carga').hidden = true, 700); }
    catch (e) { console.error(e); sin3d(); }
  }

  function montar(gT, gC) {
    if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    const movil = matchMedia('(pointer:coarse)').matches, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, movil ? 1.75 : 2)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
    const S = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .08, 400), local = new T.Group(), taller = new T.Group(), MA = Math.min(8, R.capabilities.getMaxAnisotropy());

    /* ---------- texturas y materiales ---------- */
    const TX = {}, LM = {}; gT.updateMatrixWorld(true);
    gT.traverse(o => { if (o.isMesh && /^tx_/.test(o.name)) { const n = o.name.slice(3), t = o.material.map; if (!t) return; t.flipY = false; if (/^lm_/.test(n)) { t.encoding = T.sRGBEncoding; LM[n.slice(3)] = t; } else { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = MA; t.encoding = /_(n|r)$/.test(n) ? T.LinearEncoding : T.sRGBEncoding; TX[n] = t; } t.needsUpdate = true; } });
    const rep = (n, m) => { const t = TX[n].clone(); t.repeat.set(1 / m, 1 / m); t.needsUpdate = true; return t; };
    /* [textura, metros por repetición, fuerza del relieve, rugosidad propia] */
    const ASPECTO = { piso: ['piso', 6.5, .5, 1], asfalto: ['asfalto', 3.2, .9], anden: ['anden', 3, .7], concreto: ['anden', 9, .4], ladrillo: ['ladrillo', 1.25, 1], pared: ['pared', 3, .5], paredazul: ['pared', 3, .5], madera: ['madera', 1.6, .6] };
    for (const m of ['lamina', 'azul', 'amarillo', 'rojo', 'gris', 'grafito', 'linea', 'lineaam', 'lineaaz', 'blanco', 'tronco', 'verde']) ASPECTO[m] = ['mugre', 2.6, .5, 1];
    const quitarLuz = m => { m.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin.replace(/NUM_(DIR|SPOT|POINT|RECT_AREA|HEMI)_LIGHTS/g, '0').replace(/getAmbientLightIrradiance\( ambientLightColor \)/, 'vec3( 0.0 )'))
        .replace('#include <lights_fragment_maps>', T.ShaderChunk.lights_fragment_maps.replace(/iblIrradiance \+= [^;]+;/, '') + '\n#if defined( USE_LIGHTMAP )\n float osc = clamp( dot( lightMapIrradiance, vec3( .333 ) ) * .55, 0.0, 1.0 );\n radiance *= osc; clearcoatRadiance *= osc;\n#endif'); }; m.customProgramCacheKey = () => 'luzfija'; return m; };
    const LUZ = window.CARVEGAS_LUZ || {}, mats = {};
    const estatico = (m, lm) => mats[m.name + lm] ||= (() => {
      if (m.name === 'luz') return new T.MeshBasicMaterial({ color: new T.Color(4, 3.9, 3.7) });
      const k = new T.MeshStandardMaterial({ color: m.color, roughness: m.roughness, metalness: m.metalness, envMapIntensity: 1 }), a = ASPECTO[m.name];
      if (LM[lm]) { k.lightMap = LM[lm]; k.lightMapIntensity = LUZ[lm] || 1; }
      if (a) { k.map = rep(a[0], a[1]); if (TX[a[0] + '_n']) { k.normalMap = rep(a[0] + '_n', a[1]); k.normalScale.set(a[2], a[2]); } if (a[3] && TX[a[0] + '_r']) { k.roughnessMap = rep(a[0] + '_r', a[1]); k.roughness = Math.min(1, m.roughness * 1.9); } if (['piso', 'asfalto', 'anden', 'concreto', 'ladrillo', 'madera'].includes(m.name)) k.color.set(m.name === 'concreto' ? 0xe8e4de : 0xffffff); }
      if (m.name === 'acero') { k.normalMap = rep('metal_n', .5); k.roughnessMap = rep('metal_r', .5); k.roughness = .7; }
      if (m.name === 'ventana') { k.roughness = .08; k.envMapIntensity = 1.6; } if (m.name === 'cielo') { k.transparent = true; k.opacity = .55; k.side = T.DoubleSide; } if (m.name === 'gris' && lm === 'fuera') k.side = T.DoubleSide; if (m.name === 'caucho') k.side = T.DoubleSide;
      return quitarLuz(k); })();
    const G = {}; const MAPA = { piso: 'piso', calle: 'calle', fondo: 'dentro', derecha: 'dentro', frente: 'dentro', costado: 'dentro', equipos: 'dentro', alto: 'fuera', techo: 'fuera', exterior: 'fuera' };
    for (const n of [...Object.keys(MAPA), 'follaje']) { const o = gT.getObjectByName(n); if (!o) continue; const g = G[n] = new T.Group(); g.add(o); taller.add(g); o.traverse(m => { if (!m.isMesh) return; m.matrixAutoUpdate = false; m.updateMatrix(); if (n === 'follaje') m.material = new T.MeshLambertMaterial({ color: 0x5f8f3f, side: T.DoubleSide }); else m.material = estatico(m.material, MAPA[n]); }); }
    const cielo = new T.Mesh(new T.CylinderGeometry(170, 170, 170, 48, 1, true), new T.MeshBasicMaterial({ map: TX.cielo, side: T.BackSide, toneMapped: false, fog: false })); TX.cielo.repeat.set(-1, -1); TX.cielo.offset.set(.42, 1); cielo.position.y = 170 / 2 - 170 * .18; const tapa = new T.Mesh(new T.CircleGeometry(170, 48), new T.MeshBasicMaterial({ color: 0x4d7dc9, toneMapped: false })); tapa.rotation.x = Math.PI / 2; tapa.position.y = 170 * .82 - .5; taller.add(cielo, tapa);
    S.add(taller, local); local.name = 'dinamico';
    /* luz para lo que se mueve: el taller quieto ya trae la suya calculada */
    const amb = new T.HemisphereLight(0xeaf1ff, 0x8d8a84, .32), sol = new T.DirectionalLight(0xfff2de, .6); sol.position.set(-14, 22, 18); S.add(amb, sol);

    /* ---------- avisos ---------- */
    const letrero = (w, h, dibujo, x, y, z, ry = 0, p = taller, brillo = .92) => { const c = document.createElement('canvas'), e = Math.min(110, 2048 / w); c.width = w * e; c.height = h * e; const g = c.getContext('2d'); g.scale(e, e); g.textAlign = 'center'; g.textBaseline = 'middle'; dibujo(g, w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = MA; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, color: new T.Color(brillo, brillo, brillo) })); m.position.set(x, y, z); m.rotation.y = ry; m.userData.din = true; p.add(m); return m; };
    const F = t => `700 ${t}px Poppins,Arial,sans-serif`;
    const escribir = (g, s, x, y, max, tam, col) => { g.font = F(tam); g.fillStyle = col; const w = g.measureText(s).width; if (w > max) g.font = F(tam * max / w); g.fillText(s, x, y); };
    const pastilla = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.arc(x - w / 2 + h / 2, y, h / 2, Math.PI / 2, Math.PI * 1.5); g.arc(x + w / 2 - h / 2, y, h / 2, -Math.PI / 2, Math.PI / 2); g.fill(); };
    const nombres = ['LLANTAS', 'BATERÍAS', 'MECÁNICA', 'ESCÁNER', 'FRENOS', 'SUSPENSIÓN', 'BALANCEO', 'ALINEACIÓN', 'LUBRICACIÓN'], avisos = () => {
      const aviso = (izq, t) => (g, w) => { const c = izq ? 5.5 : w - 5; escribir(g, 'CARVEGAS', c, .85, 7.4, 1.35, '#fff'); pastilla(g, c, 1.82, 5.2, .62, '#1c4fb0'); escribir(g, 'SERVICIO AUTOMOTRIZ', c, 1.84, 4.4, .42, '#fff'); escribir(g, t, w / 2, 2.62, w - 1, .62, '#fff'); };
      return [letrero(26, 3.1, aviso(true, nombres.join(' · ')), 0, 6.4, 10.5, 0, G.alto, 1.1), letrero(20.4, 3.1, aviso(false, nombres.slice().reverse().join(' · ')), -13.5, 6.4, 0, -Math.PI / 2, G.alto, .95),
        letrero(7, .7, (g, w, h) => escribir(g, 'ALINEACIÓN · BALANCEO · LUBRICACIÓN · SCANNER', w / 2, h / 2, w - .3, .46, '#15181d'), 8.8, .85, 10.01, 0, G.frente), letrero(7.5, 1.75, (g, w) => { escribir(g, '¡COMUNÍCATE CON NOSOTROS!', w / 2, .45, w - .6, .55, '#fff'); escribir(g, 'WhatsApp 312 732 8917', w / 2, 1, w - 1, .42, '#fff'); escribir(g, '604 622 1884 · @carvegasenvigado', w / 2, 1.42, w - 1, .32, '#fff'); }, 8.8, 4.05, 9.98, 0, G.frente, 1),
        letrero(15.4, 1.2, (g, w) => { pastilla(g, 2.9, .6, 5, .7, '#1c4fb0'); escribir(g, 'NUESTROS SERVICIOS', 2.9, .62, 4.2, .42, '#fff'); escribir(g, 'CUIDA TU MOTOR', 10.4, .34, 9, .44, '#fff'); escribir(g, '¡CAMBIA TU ACEITE HOY!  312 732 8917', 10.4, .84, 9.4, .4, '#ffc400'); }, -13.05, 4.1, 1.7, -Math.PI / 2, G.costado, .9)]; };
    const tablero = (t, v, c) => (g, w, h) => { g.fillStyle = '#0a1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#1c4fb0'; g.fillRect(0, 0, w, h * .2); escribir(g, t, w / 2, h * .105, w * .9, h * .11, '#fff'); escribir(g, v, w / 2, h * .52, w * .86, h * .3, c); g.strokeStyle = '#2f6fd6'; g.lineWidth = h * .012; g.beginPath(); for (let i = 0; i < 40; i++) g.lineTo(w * (.08 + i / 40 * .84), h * (.82 + Math.sin(i * 1.3) * .05 * (i % 7 ? 1 : 2))); g.stroke(); };
    letrero(.85, .54, tablero('ESCÁNER OBD2', 'LISTO', '#5fe08f'), .6, 1.56, -3.652, 0, taller, 1.5); letrero(.9, .53, tablero('ALINEACIÓN', '−0,5°  +0,1°', '#5fe08f'), -5.5, 1.9, 8.234, 0, taller, 1.4); letrero(.64, .4, tablero('BALANCEO', '0 g', '#5fe08f'), -10.153, 2, 8.099, .75, taller, 1.4);
    let carteles = avisos();

    /* ---------- reflejos tomados del propio taller ---------- */
    const pm = new T.PMREMGenerator(R), captar = (x, y, z) => { S.position.set(-x, -y, -z); S.updateMatrixWorld(true); const t = pm.fromScene(S, 0, .1, 300).texture; S.position.set(0, 0, 0); S.updateMatrixWorld(true); return t; };
    const envDentro = captar(1.5, 1.4, 0), envFuera = captar(2, 1.6, 15.6); S.environment = envDentro; pm.dispose();
    for (const n of ['calle', 'exterior', 'alto']) G[n].traverse(m => { if (m.isMesh && m.material.isMeshStandardMaterial) m.material.envMap = envFuera; });
    const P = crearPiezas(T, R, TX, envDentro);

    /* ---------- vehículos ---------- */
    const sueltas = (o, l = []) => { o.traverse(m => m.isMesh && l.push(m)); return l; };
    function fundir(raiz) { // junta mallas quietas que comparten material
      raiz.updateMatrixWorld(true); const inv = new T.Matrix4().copy(raiz.matrixWorld).invert(), lotes = {}, v3 = new T.Vector3(), M = new T.Matrix4(), NM = new T.Matrix3(), nuevas = [];
      const ver = o => { for (const c of o.children) { if (c.userData.din) continue; if (c.isMesh && !c.isInstancedMesh) (lotes[c.material.uuid] ||= []).push(c); ver(c); } }; ver(raiz);
      for (const k in lotes) { const l = lotes[k]; if (l.length < 2) { nuevas.push(l[0]); continue; } const pos = [], nor = [], uv = [];
        for (const m of l) { const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; M.multiplyMatrices(inv, m.matrixWorld); NM.getNormalMatrix(M); for (let i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i).applyMatrix4(M); pos.push(v3.x, v3.y, v3.z); v3.fromBufferAttribute(n, i).applyMatrix3(NM).normalize(); nor.push(v3.x, v3.y, v3.z); uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); } m.parent.remove(m); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); const u = new T.Mesh(g, l[0].material); raiz.add(u); nuevas.push(u); }
      return nuevas; }
    const MEDC = { sedan: { capo: [1, .945], ejes: [1.33, -1.30], via: .775, r: .335, w: ['205/55', 16, 'doble'] }, hatch: { capo: [1, .99], ejes: [1.24, -1.21], via: .745, r: .31, w: ['185/60', 15, 'multi'] }, suv: { capo: [1.05, 1.115], ejes: [1.34, -1.33], via: .79, r: .365, w: ['235/60', 18, 'estrella'] } };
    const ruedaC = {}, rueda = t => { const [medida, rin, diseno] = MEDC[t].w; ruedaC[t] ||= (() => { const g = P.rueda({ medida, rin, diseno, marca: false, seg: 36, color: t === 'suv' ? 0x8a9097 : 0xaab0b7 }); g.scale.setScalar(MEDC[t].r / (g.userData.total / 2000)); const d = P.disco(); d.position.z = -.03; g.add(d); fundir(g); return g; })(); const c = new T.Group(); c.add(ruedaC[t].clone(true)); return c; };
    const sombraT = (() => { const k = document.createElement('canvas'); k.width = 128; k.height = 64; const q = k.getContext('2d'); q.filter = 'blur(7px)'; q.fillStyle = 'rgba(0,0,0,.9)'; q.fillRect(16, 14, 96, 36); if (!q.filter || q.filter === 'none') { const g = q.createRadialGradient(64, 32, 4, 64, 32, 60); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); q.clearRect(0, 0, 128, 64); q.fillStyle = g; q.fillRect(0, 0, 128, 64); } return new T.CanvasTexture(k); })();
    const matC = { vidrio: { color: 0x0b0e11, roughness: .04, metalness: 0, envMapIntensity: 1.5 }, faro: { color: 0xb9c0c8, roughness: .08, metalness: .35 }, cromo: { color: 0xc4c7ca, roughness: .14, metalness: 1 }, negro: { color: 0x101113, roughness: .55 }, junta: { color: 0x020202, roughness: .95 }, led: { color: 0xffffff, emissive: 0xfff4e0, emissiveIntensity: .9 }, stop: { color: 0x5a0606, roughness: .12 }, stopled: { color: 0xc01010, emissive: 0xc00d08, emissiveIntensity: .7 }, placa: { color: 0xf2a900, roughness: .5 }, direccional: { color: 0xc55a08, roughness: .2 } };
    function auto(color, tipo = 'sedan', pone = true) {
      const g = new T.Group(), M = MEDC[tipo], propios = {}, mm = n => propios[n] ||= n === 'pintura' ? new T.MeshPhysicalMaterial({ color, roughness: .42, metalness: .35, clearcoat: 1, clearcoatRoughness: .05, envMap: envDentro, envMapIntensity: 1.1 }) : new T.MeshStandardMaterial({ envMap: envDentro, ...matC[n] });
      const cu = gC.getObjectByName(tipo).clone(true), ca0 = gC.getObjectByName(tipo + '_capo').clone(true), capo = new T.Group(); capo.position.set(...M.capo, 0); ca0.position.sub(capo.position); capo.add(ca0); for (const m of [...sueltas(cu), ...sueltas(ca0)]) m.material = mm(m.material.name); g.add(cu, capo);
      const fondo = new T.Mesh(new T.BoxGeometry(1.15, .55, 1.32), new T.MeshStandardMaterial({ color: 0x0b0c0e, roughness: .9, side: T.BackSide })); fondo.position.set(M.ejes[0] + .06, .58, 0); g.add(fondo);
      const vano = new T.Group(), mo = P.motor(); mo.rotation.y = Math.PI / 2; mo.position.set(M.ejes[0] + .04, tipo === 'suv' ? .72 : .58, 0); fundir(mo); vano.add(mo); vano.visible = false; g.add(vano);
      const so = new T.Mesh(new T.PlaneGeometry(5.1, 2.5), new T.MeshBasicMaterial({ map: sombraT, transparent: true, depthWrite: false, opacity: .85 })); so.rotation.x = -Math.PI / 2; so.position.y = .012; so.renderOrder = -1; so.visible = pone; g.add(so);
      const ruedas = []; for (const x of M.ejes) for (const z of [M.via, -M.via]) { const e = new T.Group(), s = new T.Group(), w = rueda(tipo); if (z < 0) w.rotation.y = Math.PI; w.traverse(m => { if (m.isMesh && m.material.isMeshStandardMaterial) m.castShadow = false; }); e.position.set(x, M.r, z); s.add(w); e.add(s); g.add(e); ruedas.push({ e, s, x, z }); }
      g.userData = { din: true, pone, tipo, pintura: mm('pintura'), ruedas, capo, vano, sombra: so, casco: [...sueltas(cu), fondo], r: M.r, eje: M.ejes[0], abrir: k => { vano.visible = k > .02; capo.rotation.z = k * 1.02; }, fuera: f => { for (const n in propios) propios[n].envMap = f ? envFuera : envDentro; } };
      return g;
    }
    const autos = { alineacion: auto(0x7f8892, 'suv', false), suspension: auto(0x8c1611, 'sedan', false), pintura: auto(0x1f4fa8, 'hatch', false) };
    autos.alineacion.position.set(-8.6, .67, 4.6); autos.suspension.position.set(-1.6, 1.62, 4.6); autos.pintura.position.set(8.8, .09, -5.8); local.add(...Object.values(autos));
    /* rines en exhibición y vidrio de la cabina */
    RINES.forEach(([k], i) => { const q = P.rueda({ rin: 17, medida: '225/45', diseno: k, goma: false, color: [0xaab0b7, 0x24282d, 0xd0d4d8, 0x8a6a3a, 0x4b5158][i] }); fundir(q); q.position.set(6.0 + i * 1.15, 1.55, .86); q.userData.rin = k; local.add(q); });
    const vidrio = new T.MeshStandardMaterial({ color: 0xdfeaf2, roughness: .03, transparent: true, opacity: .13, envMap: envDentro, envMapIntensity: 1.6, depthWrite: false, side: T.DoubleSide }); for (const [w, x, z, r] of [[7, 8.7, -2.6, 0], [6.7, 5.2, -5.95, Math.PI / 2]]) { const q = new T.Mesh(new T.PlaneGeometry(w, 2.95), vidrio); q.position.set(x, 1.65, z); q.rotation.y = r; local.add(q); }

    /* ---------- contorno luminoso ---------- */
    const cascos = new WeakMap(), res = new T.Vector2(1, 1);
    const capaM = (color, px, op) => new T.ShaderMaterial({ uniforms: { c: { value: new T.Color(color) }, px: { value: px }, o: { value: op }, res: { value: res } }, vertexShader: 'uniform float px; uniform vec2 res; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.); vec3 n = normalize(normalMatrix * normal); vec2 d = (projectionMatrix * vec4(n,0.)).xy; float l = length(d); d = l > 1e-4 ? d / l : vec2(0.); p.xy += d * px * 2. / res * p.w; gl_Position = p; }', fragmentShader: 'uniform vec3 c; uniform float o; void main(){ gl_FragColor = vec4(c,o); }', side: T.BackSide, transparent: true, depthWrite: false, blending: px > 2.5 ? T.AdditiveBlending : T.NormalBlending, toneMapped: false });
    const CAPAS = {}; const capas = k => CAPAS[k] ||= { claro: [capaM(0xbfe0ff, 1.5, .95), capaM(0x4c9dff, 5, .16), capaM(0x2f7dff, 11, .07)], fuerte: [capaM(0xffd23a, 2.2, 1), capaM(0xffb400, 7, .28), capaM(0xff9a00, 16, .12)], tenue: [capaM(0x6f8fb8, 1.1, .4)] }[k];
    function casco(obj) { // geometría única con normales suaves para que el borde no se abra
      if (cascos.has(obj)) return cascos.get(obj); obj.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(obj.matrixWorld).invert(), M = new T.Matrix4(), NM = new T.Matrix3(), pos = [], nor = {}, idx = [], v3 = new T.Vector3(), n3 = new T.Vector3();
      const recorre = o => { if (o.userData.halo || o.userData.sinHalo) return; if (o.isMesh && o.material && !o.isInstancedMesh && !(o.material.transparent && o.material.isMeshBasicMaterial)) { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, n = g.attributes.normal; M.multiplyMatrices(inv, o.matrixWorld); NM.getNormalMatrix(M); for (let i = 0; i < p.count; i++) { v3.fromBufferAttribute(p, i).applyMatrix4(M); n3.fromBufferAttribute(n, i).applyMatrix3(NM).normalize(); const k = Math.round(v3.x * 4000) + ',' + Math.round(v3.y * 4000) + ',' + Math.round(v3.z * 4000); pos.push(v3.x, v3.y, v3.z); idx.push(k); (nor[k] ||= new T.Vector3()).add(n3); } } o.children.forEach(recorre); }; recorre(obj);
      const g = new T.BufferGeometry(), no = []; for (const k in nor) nor[k].normalize(); idx.forEach(k => no.push(nor[k].x, nor[k].y, nor[k].z)); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); cascos.set(obj, g); return g; }
    function contorno(obj, tipo) { let h = obj.userData.capas; if (!tipo) { if (h) h.visible = false; return; } if (!h || h.userData.tipo !== tipo) { if (h) obj.remove(h); const g = casco(obj); h = new T.Group(); h.userData = { halo: true, din: true, tipo }; for (const m of capas(tipo)) { const k = new T.Mesh(g, m); k.userData.halo = k.userData.din = true; k.renderOrder = 5; k.raycast = () => {}; h.add(k); } obj.add(h); obj.userData.capas = h; } h.visible = true; }

    /* ---------- estudio: fondo gris casi negro ---------- */
    const lona = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d'), r = g.createRadialGradient(256, 215, 10, 256, 250, 380); r.addColorStop(0, '#646c77'); r.addColorStop(.45, '#2a2e35'); r.addColorStop(1, '#0c0e11'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; })();
    const foco = new T.Group(), clave = new T.DirectionalLight(0xffffff, 2.1), borde1 = new T.DirectionalLight(0x86b6ff, 2.2), borde2 = new T.DirectionalLight(0xffd9a0, 1.2); foco.add(clave, borde1, borde2, clave.target, borde1.target, borde2.target); foco.visible = false; S.add(foco);
    let guardado = null, enEstudio = false;
    function estudio(dejar) { if (guardado) { guardado.forEach(([o, v]) => o.visible = v); guardado = null; } enEstudio = !!dejar; taller.visible = !dejar; foco.visible = !!dejar; amb.intensity = dejar ? .22 : .32; sol.visible = !dejar; S.background = dejar ? lona : null; if (dejar) { guardado = local.children.map(o => [o, o.visible]); local.children.forEach(o => { if (!dejar.includes(o)) o.visible = false; }); } mover(); }

    /* ---------- cámara ---------- */
    const v3 = (a, b) => new T.Vector3(...(a || [0, 0, 0])), pos = v3([-24, 2.6, 21.5]), mira = v3([-2.6, 3.7, 3]), dPos = pos.clone(), dMira = mira.clone(); let modo = 'historia', puesto = '', W = 0, H = 0, corre = false, visible = true, antes = 0, fov = 50, dFov = 50, suave = .0006;
    const orb = { c: v3(), r: 5, a: 0, b: 1.2, k: 1 }, pie = { yaw: 0, pitch: 0, x: 0, z: 0, dx: null, dz: null, vx: 0, vz: 0 }, giro = { a: 0, b: 0 }, teclas = new Set(), relojes = [];
    /* estorbos para caminar: [x0, z0, x1, z1] */
    const MUROS = [[-13.3, -10.4, 13.3, -9.2], [12.0, -10.4, 13.3, 10.4], [-13.4, -10, -12.4, .8], [4.6, 9.4, 13.3, 10.4], [-13.2, 9.3, -12.2, 10.2], [-12.0, 2.6, -4.4, 6.6], [-4.0, 2.4, 1.0, 6.8], [-10.6, 7.7, -9.2, 8.8], [-6.1, 7.8, -4.9, 8.8], [-9.6, -7.6, -6.9, -2.8], [-4.9, -7.6, -2.6, -2.8], [-1.8, -5, -.8, -3.7], [.1, -4, 1.1, -3.2], [1.7, -8.4, 3.5, -7.4], [5.0, .3, 11.6, 1.1], [7.0, 4.6, 8.2, 5.8], [9.8, 6.4, 11.1, 7.8], [5.1, -9.6, 5.3, -2.5], [5.2, -2.75, 12.4, -2.45], [-4.7, 6.5, -3.4, 7.4]];
    const libre = (x, z) => x > -26 && x < 26 && z > -9 && z < 22.5 && !(x < -13.3 && z < -20) && !MUROS.some(m => x > m[0] - .28 && x < m[2] + .28 && z > m[1] - .28 && z < m[3] + .28);
    function andar(dt) {
      let mx = 0, mz = 0; const f = (teclas.has('ArrowUp') || teclas.has('w') ? 1 : 0) - (teclas.has('ArrowDown') || teclas.has('s') ? 1 : 0) + pie.vz, l = (teclas.has('d') ? 1 : 0) - (teclas.has('a') ? 1 : 0) + pie.vx; if (teclas.has('ArrowLeft')) pie.yaw += dt * 1.6; if (teclas.has('ArrowRight')) pie.yaw -= dt * 1.6;
      if (f || l) { pie.dx = null; mx = -Math.sin(pie.yaw) * f + Math.cos(pie.yaw) * l; mz = -Math.cos(pie.yaw) * f - Math.sin(pie.yaw) * l; const n = Math.max(1, Math.hypot(mx, mz)); mx = mx / n * 3 * dt; mz = mz / n * 3 * dt; }
      else if (pie.dx !== null) { const ax = pie.dx - pie.x, az = pie.dz - pie.z, n = Math.hypot(ax, az); if (n < .08) pie.dx = null; else { const s = Math.min(n, 3.4 * dt); mx = ax / n * s; mz = az / n * s; } }
      if (mx || mz) { if (libre(pie.x + mx, pie.z + mz)) { pie.x += mx; pie.z += mz; } else if (libre(pie.x + mx, pie.z) && Math.abs(mx) > .001) pie.x += mx; else if (libre(pie.x, pie.z + mz) && Math.abs(mz) > .001) pie.z += mz; else pie.dx = null; }
      const y = pie.z > 11.9 || pie.x < -14.9 ? 1.45 : 1.65; dPos.set(pie.x, y, pie.z); dMira.set(pie.x - Math.sin(pie.yaw) * Math.cos(pie.pitch) * 3, y + Math.sin(pie.pitch) * 3, pie.z - Math.cos(pie.yaw) * Math.cos(pie.pitch) * 3); return !!(mx || mz || teclas.size);
    }
    const tmp = v3(), dir = v3();
    function cuadro(ahora) {
      const dt = Math.max(.001, Math.min(.05, (ahora - antes) / 1000 || .016)); antes = ahora; let vivo = false; if (modo === 'libre' && andar(dt)) vivo = true;
      if (modo === 'puesto' || modo === 'mapa') { const an = Math.max(1, 1.3 / (cam.aspect * (W > 880 && modo === 'puesto' ? .62 : 1))), r = orb.r * orb.k * an; dMira.copy(orb.c); dPos.set(orb.c.x + r * Math.sin(orb.b) * Math.sin(orb.a), Math.max(enEstudio ? -9 : .35, orb.c.y + r * Math.cos(orb.b)), orb.c.z + r * Math.sin(orb.b) * Math.cos(orb.a)); }
      const k = quieto ? 1 : 1 - Math.pow(modo === 'libre' ? 1e-5 : suave, dt); pos.lerp(dPos, k); mira.lerp(dMira, k); fov += (dFov - fov) * k; const falta = pos.distanceTo(dPos) + mira.distanceTo(dMira);
      for (const f of relojes) if (f(dt)) vivo = true;
      cam.position.copy(pos); cam.lookAt(mira); if (modo === 'historia') { giro.a *= Math.pow(.25, dt); giro.b *= Math.pow(.25, dt); if (!arrastra || true) { cam.rotateY(giro.a); cam.rotateX(giro.b); } if (Math.abs(giro.a) + Math.abs(giro.b) > .002) vivo = true; }
      if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); } if (enEstudio) { foco.position.copy(orb.c); cam.getWorldDirection(dir); tmp.crossVectors(dir, cam.up).normalize(); clave.position.copy(tmp).multiplyScalar(-2).addScaledVector(dir, -3).add(v3([0, 3, 0])); borde1.position.copy(tmp).multiplyScalar(3).addScaledVector(dir, 3).add(v3([0, 1.6, 0])); borde2.position.copy(tmp).multiplyScalar(-3.4).addScaledVector(dir, 2.4).add(v3([0, .6, 0])); }
      cortar(); R.render(S, cam); rotular(); if ((falta > .003 || vivo) && visible) requestAnimationFrame(cuadro); else corre = false;
    }
    function mover() { if (!corre && visible && W) { corre = true; antes = performance.now(); requestAnimationFrame(cuadro); } }
    /* techo y paredes que estorban, solo cuando la cámara mira desde afuera o desde arriba */
    function cortar() { if (enEstudio) return; const p = cam.position, corta = modo === 'mapa' || modo === 'puesto', arriba = corta && p.y > 4.6; G.techo.visible = !arriba; G.alto.visible = !(arriba || (corta && (Math.abs(p.x) > 12.6 || Math.abs(p.z) > 9.6))); G.frente.visible = !(corta && p.z > 9.4); G.costado.visible = !(corta && p.x < -12.4); G.derecha.visible = !(corta && p.x > 12.4); G.fondo.visible = !(corta && p.z < -9.4); G.follaje.visible = G.exterior.visible = !(corta && arriba); }
    function medir() { W = lienzo.clientWidth; H = lienzo.clientHeight; if (!W || !H) return; R.setSize(W, H, false); R.getDrawingBufferSize(res).divideScalar(R.getPixelRatio()); cam.aspect = W / H; encuadre(); if (corre) { R.render(S, cam); } else mover(); }
    function encuadre() { const lado = W > 880; if (modo === 'puesto' && lado) cam.setViewOffset(W, H, -W * .19, 0, W, H); else if (modo === 'historia' && lado) cam.setViewOffset(W, H, -W * .13, 0, W, H); else if (modo === 'historia') cam.setViewOffset(W, H, 0, H * .13, W, H); else cam.clearViewOffset(); base(); cam.updateProjectionMatrix(); }
    const base = () => { dFov = modo === 'puesto' ? 34 : modo === 'mapa' ? 38 : modo === 'libre' ? (W < H ? 72 : 58) : W < H ? 66 : 46; };
    const camara = (c, r, a, b) => { orb.c.set(...c); orb.r = r * .94; orb.a = a; orb.b = b; orb.k = 1; mover(); };

    /* ---------- nombres flotantes ---------- */
    const cajaE = $('etiquetas'), boton = (t, f, c = '') => { const b = document.createElement(f ? 'button' : 'span'); if (f) { b.type = 'button'; b.onclick = f; } b.className = c; b.textContent = t; cajaE.append(b); return b; };
    const zonas = Object.entries(ZONAS).map(([id, [t, p]]) => ({ id, p: v3(p), b: boton(t, () => window.irAZona(id), 'zona') })); let notas = [], capitulo = null; const punto = v3();
    function rotular() {
      const lista = modo === 'puesto' ? notas : zonas, hechos = []; zonas.forEach(z => { if (modo === 'puesto') z.b.hidden = true; });
      const q = lista.map(e => { if (e.p) punto.copy(e.p); else { e.o.getWorldPosition(punto); punto.y += e.dy || 0; } const d = punto.distanceTo(cam.position); tmp.copy(punto).applyMatrix4(cam.matrixWorldInverse); const atras = tmp.z > -.2; punto.project(cam); return { e, d, x: (punto.x + 1) / 2 * W, y: (1 - punto.y) / 2 * H, w: (e.w ||= e.b.offsetWidth || 90) / 2 + 4, ver: !atras && Math.abs(punto.x) < 1.02 && Math.abs(punto.y) < 1.05 }; });
      for (const o of q) { let ve = o.ver; if (modo === 'historia') ve = ve && capitulo && capitulo.zonas && (capitulo.zonas === '*' || capitulo.zonas.includes(o.e.id)) && pos.distanceTo(dPos) < 1.2; if (modo === 'libre') ve = ve && o.d < 26 && (o.d < 13 || Math.abs(pie.x) < 13); o.ve = ve; o.e.b.hidden = !ve; }
      q.filter(o => o.ve).sort((a, b) => a.d - b.d).forEach(o => { for (let n = 0; n < 9; n++) { const c = hechos.find(h => Math.abs(h.x - o.x) < h.w + o.w && Math.abs(h.y - o.y) < 34); if (!c) break; o.y = c.y - 35; } hechos.push(o); o.x = Math.min(W - o.w - 4, Math.max(o.w + 4, o.x)); const s = modo === 'libre' ? Math.max(.72, Math.min(1, 9 / o.d)) : 1; o.e.b.style.transform = `translate(${o.x}px,${o.y}px) translate(-50%,-50%) scale(${s})`; o.e.b.style.opacity = modo === 'libre' ? Math.max(.55, Math.min(1, 14 / o.d)) : 1; });
    }

    /* ---------- modos ---------- */
    const sal = $('salir'), cam2 = $('caminar'), plano = $('plano'), ayuda = $('ayuda');
    function poner(m) { const inm = m !== 'historia'; ayuda.classList.remove('ver'); modo = m; suave = m === 'historia' ? .02 : .0006; html.classList.toggle('inmersivo', inm); html.dataset.modo = m; sal.hidden = !inm; cam2.hidden = m === 'libre'; plano.hidden = m === 'mapa'; cam2.textContent = inm ? 'Caminar' : 'Caminar por el taller'; sal.textContent = m === 'puesto' && venia !== 'historia' ? 'Volver al taller' : 'Volver a la historia'; $('palanca').hidden = !(m === 'libre' && movil); if (m !== 'puesto') { puesto = ''; notas.forEach(n => n.b.remove()); notas = []; if (enEstudio) estudio(null); window.Modulos && Modulos.abrir(''); } medir(); base(); mover(); document.dispatchEvent(new CustomEvent('modo3d', { detail: m })); }
    let venia = 'historia';
    window.irAZona = id => { if (!ZONAS[id]) return; if (modo !== 'puesto') venia = modo; notas.forEach(n => n.b.remove()); notas = []; if (enEstudio) estudio(null); puesto = id; modo = 'puesto'; camara([ZONAS[id][1][0], 1, ZONAS[id][1][2]], 9, .3, 1); poner('puesto'); pos.lerp(dPos, .0); window.Modulos && Modulos.abrir(id); mover(); };
    window.salirDePuesto = () => { if (modo === 'puesto' && venia !== 'historia') return poner(venia); poner('historia'); document.dispatchEvent(new Event('volver-historia')); };
    sal.onclick = window.salirDePuesto;
    cam2.onclick = () => { const p = modo === 'historia' && capitulo ? capitulo : { p: [2.9, 1.7, 8.6], l: [0, 1.4, 0] }; let [x, , z] = p.p; if (!libre(x, z)) { x = 2.9; z = 8.8; } pie.x = x; pie.z = z; pie.yaw = Math.atan2(x - p.l[0], z - p.l[2]); pie.pitch = 0; pie.dx = null; venia = 'historia'; poner('libre'); ayuda.textContent = movil ? 'Arrastra para mirar. Toca el piso o usa la palanca para caminar.' : 'Arrastra para mirar. Haz clic en el piso o usa W, A, S, D.'; ayuda.classList.add('ver'); setTimeout(() => ayuda.classList.remove('ver'), 5200); };
    plano.onclick = () => { poner('mapa'); camara([0, 0, 0], 31, -.35, .62); };

    /* ---------- dedos, ratón y teclas ---------- */
    const dedos = new Map(); let sep = 0, arrastra = false, ini = null; const rayo = new T.Raycaster();
    const meta = new T.Mesh(new T.RingGeometry(.2, .27, 40), new T.MeshBasicMaterial({ color: 0xffc400, transparent: true, opacity: .9, depthWrite: false })); meta.rotation.x = -Math.PI / 2; meta.visible = false; S.add(meta);
    lienzo.addEventListener('pointerdown', e => { dedos.set(e.pointerId, [e.clientX, e.clientY]); sep = 0; ini = [e.clientX, e.clientY, performance.now()]; try { lienzo.setPointerCapture(e.pointerId); } catch (x) {} });
    lienzo.addEventListener('pointermove', e => { const p = dedos.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); const n = dedos.size;
      if (modo === 'libre') { if (n === 1) { pie.yaw += dx * .0045; pie.pitch = Math.max(-.7, Math.min(.7, pie.pitch + dy * .0035)); } }
      else if (modo === 'historia') { giro.a = Math.max(-.6, Math.min(.6, giro.a + dx * .0022)); if (e.pointerType === 'mouse') giro.b = Math.max(-.25, Math.min(.25, giro.b + dy * .0018)); }
      else { if (n === 1) { orb.a -= dx * .008; orb.b = Math.min(1.52, Math.max(.05, orb.b - dy * .006)); } if (n === 2) { const [a, b] = [...dedos.values()], s = Math.hypot(a[0] - b[0], a[1] - b[1]); if (sep) zoom(sep / s); sep = s; } } mover(); });
    const suelta = e => { dedos.delete(e.pointerId); sep = 0; if (e.type === 'pointerup' && modo === 'libre' && ini && Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) < 9 && performance.now() - ini[2] < 450) { const b = lienzo.getBoundingClientRect(); rayo.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); const d = rayo.ray.direction, o = rayo.ray.origin; if (d.y < -.02) { const t = (o.y - .1) / -d.y; if (t < 40) { pie.dx = o.x + d.x * t; pie.dz = o.z + d.z * t; meta.position.set(pie.dx, .13, pie.dz); meta.visible = true; clearTimeout(meta.t); meta.t = setTimeout(() => { meta.visible = false; mover(); }, 1300); } } mover(); } };
    lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
    const zoom = f => { orb.k = Math.min(1.7, Math.max(.4, orb.k * f)); mover(); }; $('mas').onclick = () => zoom(.84); $('menos').onclick = () => zoom(1.19);
    lienzo.addEventListener('wheel', e => { if (modo === 'puesto' || modo === 'mapa') { e.preventDefault(); zoom(e.deltaY > 0 ? 1.08 : .93); } }, { passive: false });
    const TE = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'], tecla = k => k.length === 1 ? k.toLowerCase() : k;
    addEventListener('keydown', e => { if (e.key === 'Escape' && modo !== 'historia') return window.salirDePuesto(); if (modo !== 'libre' || !TE.includes(tecla(e.key))) return; e.preventDefault(); teclas.add(tecla(e.key)); mover(); }); addEventListener('keyup', e => teclas.delete(tecla(e.key))); addEventListener('blur', () => teclas.clear());
    const pal = $('palanca'), bola = pal.firstElementChild; const mp = e => { const b = pal.getBoundingClientRect(); let x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1; const n = Math.max(1, Math.hypot(x, y)); x /= n; y /= n; pie.vx = x; pie.vz = -y; bola.style.transform = `translate(${x * 26}px,${y * 26}px)`; mover(); };
    pal.addEventListener('pointerdown', e => { pal.setPointerCapture(e.pointerId); mp(e); }); pal.addEventListener('pointermove', e => { if (pal.hasPointerCapture(e.pointerId)) mp(e); }); for (const n of ['pointerup', 'pointercancel']) pal.addEventListener(n, () => { pie.vx = pie.vz = 0; bola.style.transform = ''; });
    relojes.push(() => modo === 'libre' && !!(pie.vx || pie.vz || pie.dx !== null));
    const ro = new ResizeObserver(medir); ro.observe(lienzo); const io = new IntersectionObserver(x => { visible = x[0].isIntersecting; mover(); }); io.observe(lienzo);

    /* ---------- foto de estudio para las tiendas ---------- */
    const envFoto = P.env, foto = (obj, lado = 420, ang = -.55, halo = 'claro') => { const s = new T.Scene(), c = new T.PerspectiveCamera(26, 1, .01, 50), g = new T.Group(); s.background = lona; s.environment = envFoto; s.add(new T.HemisphereLight(0xffffff, 0x30343a, .3)); for (const [col, i, p] of [[0xffffff, 2.2, [-2, 3, 3]], [0x86b6ff, 2.4, [3, 2, -3]], [0xffd9a0, 1.2, [-3, 1, -2]]]) { const l = new T.DirectionalLight(col, i); l.position.set(...p); s.add(l); } g.add(obj); g.rotation.y = ang; s.add(g); if (halo) contorno(obj, halo); const b = new T.Box3().setFromObject(g), m = b.getCenter(v3()), t = b.getSize(v3()).length() * 1.16; c.position.set(m.x, m.y + t * .5, m.z + t * 1.95); c.lookAt(m); const pr = R.getPixelRatio(), rs = res.clone(); R.setPixelRatio(1); R.setSize(lado, lado, false); res.set(lado / 1.4, lado / 1.4); R.render(s, c); const k = document.createElement('canvas'); k.width = k.height = lado; k.getContext('2d').drawImage(lienzo, 0, 0); R.setPixelRatio(pr); if (W) R.setSize(W, H, false); res.copy(rs); return k; };
    window.Local = { T, R, S, P, local, autos, auto, camara, mover, fundir, foto, quieto, relojes, contorno, estudio, envFuera, envDentro, ojo: () => cam.position, cerrar: () => poner('historia'), zona: () => modo === 'puesto' ? puesto : modo, modo: () => modo, sombra: mover, letrero, escribir, notas: l => { notas.forEach(n => n.b.remove()); notas = l.map(n => ({ dy: .07, ...n, b: boton(n.t, n.f, 'pieza') })); mover(); }, repintar: () => { if (W) { R.render(S, cam); mover(); } },
      /* la historia manda la cámara: posición, punto de mira y capítulo activo */
      historia(p, l, cap, ya) { capitulo = cap; if (modo !== 'historia') return; dPos.set(...p); dMira.set(...l); if (ya) { pos.copy(dPos); mira.copy(dMira); } mover(); } };
    html.dataset.modo = 'historia'; medir(); document.dispatchEvent(new Event('local-listo'));
    document.fonts && document.fonts.load('700 40px Poppins').then(() => { carteles.forEach(m => { m.parent.remove(m); m.material.map.dispose(); }); carteles = avisos(); mover(); }).catch(() => {});
  }
}
