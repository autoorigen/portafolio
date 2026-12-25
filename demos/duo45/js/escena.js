/* Escena 3D de Duo 45. Expone window.Escena. El modelo sale de blender/construir.py
   Vistas: edificio, piso abierto, apartamento aislado y dentro de un espacio. */
(() => {
const T = THREE, W = 7.56, HP = 2.6, CORTE = 1.45, lienzo = document.getElementById('escena'), capa = document.getElementById('rotulos');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const zPiso = n => n === 'semi' ? -1.3 : n === 'local' ? 1.3 : 4.3 + (n - 2) * HP;
const ORDEN = ['semi', 'local', 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 'cubierta'];

/* Centro (x, fondo) de cada espacio, en el orden de datos.js. Los tipos -02 se reflejan. */
const N1 = [[2, 4.1], [1.7, 7.1], [3.27, 6.6], [1.35, 13.4], [2.1, 9], [2, .8]], N2 = [[1.35, 13.4], [2.05, 11.2], [2, 9], [2.3, 6.7]];
const PUNTOS = { 'duplex-01': [N1, N2], 'duplex-02': [N1, N2], 'estudio-01': [N1], 'estudio-02': [N1],
  'apto-1001': [[[1.8, 3.5], [1.7, 7.1], [3.27, 6.6], [5.7, 1.6], [1.35, 13.4], [5.2, 3.8], [2.1, 9], [2, .8]]],
  'estudio-1002': [[[5.9, 11.6], [5.4, 9.1], [7.0, 13.1], [5.4, 6.2], [6.7, 3.9], [6, 14.4]]],
  local: [[[6.6, 1.6], [1.5, 7.4], [2, 3.2], [6, 12.6], [3.8, 18.6]]], semi: [[[3.8, 18.4], [6.2, 8.6], [6.4, 3.1], [3.9, 9.7], [1.5, 1.6]]] };
/* Desde dónde se mira cada espacio: ojo (x, fondo, alto) y punto que se mira, en metros sobre el piso. */
const comun = { ropas: [2.45, 7.28, 1.62, 3.35, 5.95, .5], cocina: [.55, 4.95, 1.62, 2.35, 7.3, .95], bano: [1.42, 9.62, 1.62, 2.55, 8.55, .62], hab: [.5, 12.3, 1.6, 2.1, 14.2, .55], balcon: [3.3, 1.62, 1.6, 1.5, -2.2, .55] };
const O1 = [[3.3, 2.05, 1.6, 1.35, 6.2, 1.25], comun.cocina, comun.ropas, comun.hab, comun.bano, comun.balcon];
const O2 = [[.5, 12.25, 1.6, 2.2, 14.0, .5], [1.42, 10.62, 1.62, 2.6, 11.6, .62], [.62, 9.75, 1.6, 2.2, 8.75, 1.0], [.6, 7.85, 1.62, 2.7, 5.3, .75]];
const OJOS = { 'duplex-01': [O1, O2], 'duplex-02': [O1, O2], 'estudio-01': [[[2.45, 1.98, 1.6, 1.75, 6.3, 1.1], ...O1.slice(1)]], 'estudio-02': [[[2.3, 1.98, 1.6, 1.8, 6.3, 1.05], ...O1.slice(1)]],
  'apto-1001': [[[1.3, 1.95, 1.6, 2.35, 6.0, 1.05], comun.cocina, comun.ropas, [7.15, 2.8, 1.6, 4.9, 1.1, .6], comun.hab, [4.0, 3.75, 1.62, 5.7, 3.85, .7], comun.bano, comun.balcon]],
  'estudio-1002': [[[6.2, 13.35, 1.6, 5.75, 9.4, 1.0], [6.25, 10.3, 1.62, 5.1, 8.7, .85], [5.75, 12.95, 1.6, 7.2, 13.05, .7], [6.75, 7.7, 1.6, 4.7, 5.9, .5], [6.2, 4.45, 1.62, 7.05, 3.55, .6], [5.0, 13.75, 1.6, 6.9, 18, .5]]],
  local: [[[5.6, -5.2, .45, 4.4, 1.5, .7], [.75, 8.7, 1.6, 1.9, 2.4, 1.05], [3.25, 5.75, 1.65, 1.0, 1.4, .75], [5.15, 14.6, 1.65, 6.5, 11.2, 1.0], [.7, 15.9, 1.65, 4.6, 20.4, .8]]],
  semi: [[[3.9, 12.9, 1.6, 3.9, 19.5, .75], [5.9, 13.4, 1.6, 6.15, 8.6, .7], [4.35, 5.9, 1.6, 6.4, 1.6, .55], [3.95, 12.2, 1.6, 3.95, 9.4, .7], [1.55, 8.4, 1.6, 1.5, .4, 1.0]]] };
/* Cupos del semisótano: x0, x1, fondo0, fondo1 */
const CUPOS = { carro: [[.28, 2.55, 16.4, 21.2], [2.7, 4.88, 16.4, 21.2], [5.02, 7.3, 16.4, 21.2], [5.05, 7.3, 6.2, 10.9]], moto: [4, 3, 2, 1, 0].map(i => [5.45, 7.3, .3 + i * 1.15, 1.25 + i * 1.15]) };

let rend;
try { rend = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { document.getElementById('carga-texto').textContent = 'Este navegador no puede mostrar el modelo 3D. Los datos y planos sí están abajo.'; window.Escena = null; return; }
/* movil: página en una columna (un celular acostado usa las columnas). liviano: equipo táctil, gasta menos memoria y dibujo */
const movil = () => innerWidth < 640 || innerWidth <= 860 && innerHeight > 500, liviano = innerWidth <= 860 || matchMedia('(pointer:coarse)').matches;
rend.setPixelRatio(Math.min(devicePixelRatio, liviano ? 1.75 : 2));
rend.toneMapping = T.ACESFilmicToneMapping; rend.shadowMap.enabled = true; rend.shadowMap.type = T.PCFShadowMap; rend.shadowMap.autoUpdate = false;
const esc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .5, 400);

/* cielo: domo con degradado que pasa de atardecer a noche */
const uCielo = { a: { value: new T.Color() }, b: { value: new T.Color() }, n: { value: 0 } };
const domo = new T.Mesh(new T.SphereGeometry(180, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: uCielo,
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;uniform vec3 a,b;uniform float n;float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
  float r(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float y=clamp(p.y*1.5+.12,0.,1.);vec3 c=p.y<0.?mix(mix(b,a*.3,.75),a*.5,clamp(-p.y*1.6,0.,1.)):mix(b,a,pow(y,.75));vec2 q=p.xz/(abs(p.y)+.25)*2.2;float k=r(q)+.5*r(q*2.1)+.25*r(q*4.3);
  c=mix(c,mix(c*.80,vec3(.30,.36,.55),.35),smoothstep(1.0,1.35,k)*smoothstep(.02,.2,p.y)*(1.-smoothstep(.5,.8,p.y))*(1.-n*.8));
  vec2 g=normalize(p.xz+1e-5)*3.4+20.;float m=.05+.085*r(g)+.03*r(g*2.7);float m2=.015+.07*r(g*1.7+7.);vec3 t=mix(b,a*.3,.75);
  c=mix(c,mix(b,a*.42,.62),smoothstep(m+.004,m,p.y)*step(-.001,p.y));c=mix(c,t,smoothstep(m2+.003,m2,p.y)*step(-.001,p.y));
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` })); domo.position.set(W / 2, 0, -8); esc.add(domo);
const hemi = new T.HemisphereLight(0xffffff, 0x8a7f86, 1), sol = new T.DirectionalLight(0xffffff, 1);
sol.position.set(-26, 44, 30); sol.target.position.set(W / 2, 12, -8); sol.castShadow = true; sol.shadow.mapSize.setScalar(liviano ? 1024 : 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .05;
Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 5, far: 110 }); esc.add(hemi, sol, sol.target);
esc.fog = new T.Fog(0xffffff, 60, 170);
/* luces de selección: una por lado del edificio */
const foco = { izq: new T.PointLight(0xffffff, 0, 11, 1.6), der: new T.PointLight(0xffffff, 0, 11, 1.6) }; esc.add(foco.izq, foco.der);

const C = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);
const mats = [], cortinas = [], uMinima = { value: 0 };
function ambiente(n, d) {
  uCielo.a.value.copy(C(0x5d93e0, 0x141a35, n)); uCielo.b.value.copy(C(0xcfe2f7, 0x4a4a72, n)); uCielo.n.value = n; esc.fog.color.copy(C(0xb9d0ee, 0x34365a, n));
  hemi.color.copy(C(C(0xbfd4ff, 0x7d8cc9, n), 0xfff1df, d * .8)); hemi.groundColor.copy(C(0x9a8e95, 0x3c3444, n)); hemi.intensity = (1.05 - .62 * n) * (1 - .35 * d);
  sol.color.copy(C(0xffd9b3, 0x9fb0ff, n)); sol.intensity = 1.8 - 1.35 * n;
  uMinima.value = .045 * d; for (const m of mats) m.lightMapIntensity = (.8 +   .15 * n + .12 * d) * 2.5 * Math.PI; for (const m of cortinas) m.emissiveIntensity = .55 - .47 * d;
}

/* ---- estado ---- */
const grupos = {}, piezas = {}, cajas = {};
const est = { az: -.35, el: .1, alto: 34, ancho: 12, x: W / 2, y: 15, z: -4, noche: 0 }, meta = { ...est };
const den = { x: 0, y: 0, z: 0, gi: 0, in: 0, fov: 66, pez: 0, ang: 74 }, denM = { ...den }; let mez = 0, mezM = 0, plena = false, ojoPez = true;
let abierto = null, aislada = null, sucio = true, listo = false, area = { x: 0, y: 0, w: 1, h: 1 }, areaV = { ...area }, filtroVis = null, modoTinte = 'nada', encima = null, animando = 0, tocables = false;
let vecinos = null, entorno = null, frente = null; const levante = {}; ORDEN.forEach(k => levante[k] = { y: 0, m: 0 });

const suave = t => t * t * (3 - 2 * t), P0 = new T.Vector3(), T0 = new T.Vector3(), P1 = new T.Vector3(), T1 = new T.Vector3();
function encuadre() {
  const w = innerWidth, h = lienzo.clientHeight, f0 = 32 * Math.PI / 360, tan = Math.tan(f0), k = suave(mez);
  const d = Math.max(est.alto / (2 * tan * areaV.h / h), est.ancho / (2 * tan * areaV.w / h));
  const ce = Math.cos(est.el); P0.set(est.x + d * Math.sin(est.az) * ce, Math.max(est.y + d * Math.sin(est.el), .9), est.z + d * Math.cos(est.az) * ce); T0.set(est.x, est.y, est.z);
  if (k > 0) { P1.set(den.x, den.y, den.z); T1.set(den.x + 4 * Math.sin(den.gi) * Math.cos(den.in), den.y + 4 * Math.sin(den.in), den.z - 4 * Math.cos(den.gi) * Math.cos(den.in)); P0.lerp(P1, k); T0.lerp(T1, k); }
  cam.position.copy(P0); cam.lookAt(T0); const f1 = Math.atan(Math.tan(den.fov * Math.PI / 360) * h / areaV.h); cam.fov = (f0 + (f1 - f0) * k) * 360 / Math.PI; cam.near = k > .4 ? .05 : .5;
  cam.setViewOffset(w, h, w / 2 - (areaV.x + areaV.w / 2), h / 2 - (areaV.y + areaV.h / 2), w, h);
  esc.fog.near = (d + 25) * (1 - k) + 50 * k; esc.fog.far = (d + 150) * (1 - k) + 170 * k;
}
function talla() { const h = lienzo.clientHeight; rend.setSize(innerWidth, h, false); cam.aspect = innerWidth / h; cam.updateProjectionMatrix(); sucio = true; }

function abrir(k) { if (abierto === k) return; abierto = k; const i = k == null ? 99 : ORDEN.indexOf(k); ORDEN.forEach((o, j) => levante[o].m = j > i ? 15 + (j - i) * .9 : 0); animando = 1; tintar(); }
function aislar(u) { if (aislada === u) return; aislada = u; animando = 1; tintar(); }
/* Decide qué piezas se ven. Dentro de un espacio el edificio está completo, para que haya techo y vista. */
function actualizarPisos(dt) {
  let mov = false; const i = abierto == null ? 99 : ORDEN.indexOf(abierto), u = !plena && aislada, iE = estoy ? ORDEN.indexOf(estoy.k) : 0, fachada = !estoy || estoy.u.id === 'local', base = u && (u.id === 'local' || u.id === 'semi' ? u.id : u.piso);
  ORDEN.forEach((o, j) => { const l = levante[o], g = grupos[o]; if (!g) return;
    const v = calmo || u ? 1 : 1 - Math.exp(-dt * (l.m ? 4.2 : 5.5)); if (Math.abs(l.m - l.y) > .01) { l.y += (l.m - l.y) * v; mov = true; } else l.y = l.m;
    g.position.y = g.userData.y + (plena ? 0 : l.y);
    const dentroDe = u ? j <= i && j >= ORDEN.indexOf(base) : plena ? fachada || j >= iE - 1 && j <= iE + estoy.u.niveles - estoy.nivel + 1 : !(l.m && l.y > l.m * .82); g.visible = dentroDe;
    for (const p of piezas[o]) { if (p.capa === 'hi') p.o.position.y = p.y - .004; p.o.visible = plena ? fachada || (j >= iE - estoy.nivel && j < iE - estoy.nivel + estoy.u.niveles ? estoy.u.lado === 'todo' || o === 10 || p.zona !== (estoy.u.lado === 'izq' ? 'der' : 'izq') || p.capa === 'ex' : p.capa !== 'hi') : (!(p.capa === 'hi' && j === i) && (!u || u.lado === 'todo' ? !(u && p.capa === '') || o === 'semi' : p.zona === u.lado)); } });
  if (vecinos) { vecinos.visible = plena || (!u && !['semi', 'local', 2, 3].includes(abierto)); entorno.visible = plena || !u; frente.visible = plena; }
  cuposG.visible = u ? u.id === 'semi' : plena && aislada && aislada.id === 'semi'; return mov;
}

/* ---- volúmenes de luz de cada unidad ---- */
const BLANCO = 0xfff3d8, cuposG = new T.Group(); esc.add(cuposG); cuposG.visible = false;
const matLuz = c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending, fog: false });
function bloque(x0, x1, f0, f1, z0, z1, m) { const b = new T.Mesh(new T.BoxGeometry(x1 - x0, z1 - z0, f1 - f0), m); b.position.set((x0 + x1) / 2, (z0 + z1) / 2, -(f0 + f1) / 2); return b; }
function huella(u) {
  if (u.id === 'semi') return [[-.05, W + .05, -.1, 21.6]]; if (u.id === 'local') return [[-.05, W + .05, -.05, 21.6]];
  if (u.id === '1001') return [[-.04, 3.77, -.16, 15.14], [3.79, W + .04, -.16, 4.5]]; if (u.id === '1002') return [[3.79, W + .04, 4.52, 15.14]];
  const f = u.niveles === 2 ? -.4 : -.1; return u.lado === 'izq' ? [[-.05, 3.77, f, 15.14]] : [[3.79, W + .05, f, 15.14]];
}
function crearCajas(us) {
  for (const u of us) { const n = typeof u.piso === 'number' && u.id !== 'local' && u.id !== 'semi' ? u.piso : u.id, z = zPiso(n), h = u.id === 'local' ? 2.95 : u.id === 'semi' ? 2.5 : HP * u.niveles, col = BLANCO, m = matLuz(col), g = new T.Group();
    for (const q of huella(u)) for (const corta of [0, 1]) { const b = bloque(...q, z - .12, corta ? z + CORTE + .03 : z + h - .24, m); b.userData = { id: u.id, corta }; b.renderOrder = 3; g.add(b);
      const l = new T.LineSegments(new T.EdgesGeometry(b.geometry), new T.LineBasicMaterial({ color: col, transparent: true, opacity: 0, toneMapped: false, fog: false })); l.position.copy(b.position); l.renderOrder = 4; l.userData = { corta }; g.add(l); }
    g.userData = { m, u, n, z, h }; cajas[u.id] = g; esc.add(g); }
}
function crearCupos(P) { for (const k in CUPOS) CUPOS[k].slice(0, P[k].cupos).forEach(q => { const m = matLuz(BLANCO); m.opacity = .20; const b = bloque(...q, -1.285, -1.27, m); b.renderOrder = 3; cuposG.add(b);
  const l = new T.LineSegments(new T.EdgesGeometry(b.geometry), new T.LineBasicMaterial({ color: BLANCO, toneMapped: false, fog: false })); l.position.copy(b.position); cuposG.add(l); }); }
/* encima: conjunto de ids resaltados. modoTinte: nada (portada), suave (explorador), piso (planta abierta) */
function tintar() {
  const hay = encima && encima.size, luz = { izq: null, der: null };
  for (const id in cajas) { const g = cajas[id], { u, m, n, z, h } = g.userData, on = hay && encima.has(id), enPiso = modoTinte === 'piso' && (abierto === n || typeof n === 'number' && abierto > n && abierto < n + u.niveles); g.position.y = enPiso && abierto !== n ? (abierto - n) * HP : 0;
    const pasa = !filtroVis || filtroVis(u); let o = 0, a = 0;
    if (modoTinte === 'piso') { if (enPiso) { o = on ? .24 : .05; a = on ? 1 : .55; } }
    else if (modoTinte !== 'fuera') { if (on) { o = .34; a = 1; } else if (modoTinte === 'suave' && u.id !== 'semi' && pasa) { o = filtroVis ? .2 : .045; a = filtroVis ? .5 : .22; } }
    if (modoTinte === 'suave' && !pasa && !on) o = a = 0;
    g.visible = !aislada && !plena && (modoTinte === 'piso' ? enPiso : abierto == null && modoTinte !== 'fuera'); m.opacity = o;
    for (const c of g.children) { c.visible = !!c.userData.corta === (modoTinte === 'piso'); if (c.isLineSegments) c.material.opacity = a; }
    if (g.visible && on) for (const s of u.lado === 'todo' || id === '1001' ? ['izq', 'der'] : [u.lado]) if (!luz[s] || on) luz[s] = { y: modoTinte === 'piso' ? z + 3 : z + h * .5, z: modoTinte === 'piso' ? -7 : 2.2, f: (modoTinte === 'piso' ? 0 : 1) }; }
  for (const s in foco) { const l = luz[s], f = foco[s]; f.intensity = l ? 60 * l.f : 0; if (l) { f.color.set(BLANCO); f.position.set(s === 'izq' ? 1.7 : W - 1.7, l.y, l.z); } }
  sucio = true;
}
/* ---- rótulos ---- */
let rot = []; const v3 = new T.Vector3();
const quitarRotulos = () => { capa.textContent = ''; rot = []; sucio = true; };
function rotulo(titulo, sub, x, y, z, clase, clic) { const s = document.createElement(clic ? 'button' : 'span'); s.className = clase || ''; if (clic) { s.tabIndex = -1; s.onclick = clic; } s.append(titulo); if (sub) { const m = document.createElement('small'); m.textContent = sub; s.append(m); } capa.append(s); rot.push([s, x, y, z]); return s; }
function rotularEspacios(u, tipo, nivel, clic) {
  quitarRotulos(); const pts = PUNTOS[u.tipo][nivel], f = x => x.toFixed(2).replace('.', ','), z = zPiso(abierto) + 1;
  tipo.niveles[nivel].espacios.forEach((e, i) => { let [x, y] = pts[i]; if (/-02$/.test(u.tipo)) x = W - x; rotulo(e.nombre.replace(/ \(.*/, ''), e.ancho ? `${f(e.ancho)} × ${f(e.largo)} m` : '', x, y, z, '', () => clic(i)); });
}
function rotularUnidades(us, texto, clic) { quitarRotulos(); for (const u of us) { const x = u.id === '1001' ? 2.2 : u.lado === 'izq' ? 1.9 : W - 1.9, y = u.id === '1002' ? 11.6 : u.id === '1001' ? 3.6 : u.lado === 'todo' ? 10 : u.lado === 'izq' ? 5 : 9; rotulo(u.id === 'local' ? 'Local' : u.id === 'semi' ? 'Semisótano' : u.id, texto(u), x, y, zPiso(abierto) + 1.6, 'unidad', () => clic(u)); } }
function etiquetaPiso(titulo, sub, id) { quitarRotulos(); const g = cajas[id].userData; rotulo(titulo, sub, W + .3, -.3, Math.max(.6, g.z + Math.min(g.h, 5.2) / 2), 'piso'); }
function moverRotulos() {
  const w = innerWidth, h = lienzo.clientHeight, puestos = [];
  for (const [s, x, y, z] of rot) { v3.set(x, z, -y).project(cam); let px = (v3.x + 1) * w / 2, py = (1 - v3.y) * h / 2; const bw = s.offsetWidth / 2 + 2, bh = s.offsetHeight / 2 + 2;
    if (s.className === 'piso') { px = Math.min(px + bw + 14, w - bw - 6); s.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`; s.style.visibility = 'visible'; continue; }
    if (s.classList.contains('unidad')) { /* los dos apartamentos de un piso siempre muestran su letrero */ px = Math.max(area.x + bw, Math.min(area.x + area.w - bw, px)); py = Math.max(area.y + bh, py); const q = puestos[0]; if (q && Math.abs(q[0] - px) < q[2] + bw && Math.abs(q[1] - py) < q[3] + bh) { py = q[1] - q[3] - bh - 1; if (py < area.y + 1) { py = q[1]; px = q[0] + q[2] + bw + 1; } } }
    s.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`; const choca = puestos.some(p => Math.abs(p[0] - px) < p[2] + bw && Math.abs(p[1] - py) < p[3] + bh), dentroA = px - bw > area.x - 4 && px + bw < area.x + area.w + 4 && py > area.y;
    const v = !animando && abierto != null && mez < .02 && dentroA && !choca; s.style.visibility = v ? 'visible' : 'hidden'; if (v) puestos.push([px, py, bw, bh]); }
}

/* ---- entrar a un espacio ---- */
/* Al cambiar de vista, la imagen anterior se queda encima y se desvanece: no hay cortes ni se atraviesan muros */
const foto = document.getElementById('foto'), pincel = foto.getContext('2d'); let tapa = 0;
function fundir() { if (calmo || !listo || perdido) return; dibujar(); if (foto.width !== lienzo.width || foto.height !== lienzo.height) { foto.width = lienzo.width; foto.height = lienzo.height; } pincel.drawImage(lienzo, 0, 0); tapa = 1; foto.style.opacity = 1; foto.style.visibility = 'visible'; }
function entrar(u, nivel, i) {
  const p = OJOS[u.tipo][nivel][i], k = u.id === 'local' || u.id === 'semi' ? u.id : u.piso + nivel, z = zPiso(k), r = /-02$/.test(u.tipo), X = x => r ? W - x : x;
  denM.x = X(p[0]); denM.z = -p[1]; denM.y = z + p[2]; const dx = X(p[3]) - X(p[0]), dy = p[4] - p[1], dz = p[5] - p[2]; let g = Math.atan2(dx, dy); if (mezM) { while (g - den.gi > Math.PI) g -= 2 * Math.PI; while (g - den.gi < -Math.PI) g += 2 * Math.PI; }
  ruta = null; if (plena) fundir(); denM.gi = g; denM.in = Math.atan2(dz, Math.hypot(dx, dy)) * .8; denM.fov = 68; denM.ang = 74; denM.pez = ojoPez ? 1 : 0; estoy = { u, nivel, k }; Object.assign(den, denM); mezM = 1; animando = 1; sucio = true;
}
const salir = () => { if (mezM) { if (plena) { fundir(); mez = Math.min(mez, .5); plena = false; animando = 1; areaV = { ...area }; Object.assign(est, meta); tintar(); } mezM = 0; estoy = ruta = null; sucio = true; } };
const mirar = (dg, di) => { if (ruta) ruta.gira = false; denM.gi += dg; denM.in = Math.max(-1.1, Math.min(1.1, denM.in + di)); sucio = true; }, lente = f => { denM.fov = Math.max(38, Math.min(86, denM.fov * f)); denM.ang = Math.max(46, Math.min(80, denM.ang * (1 + (f - 1) * .6))); sucio = true; };
const amplia = si => { ojoPez = si; if (mezM) denM.pez = si ? 1 : 0; sucio = true; };

/* ---- lente ojo de pescado ----
   Se dibujan solo las caras de 90° que la pantalla necesita (en un celular vertical: frente, arriba y abajo) y un
   sombreador las une. d = 0 es una lente normal y d = 1 una estereográfica, por eso el paso entre las dos es continuo. */
const MARGEN = 46 * Math.PI / 180, CARAS = [[0, 0], [Math.PI / 2, 0], [-Math.PI / 2, 0], [0, -Math.PI / 2], [0, Math.PI / 2]].map(([x, y]) => new T.Quaternion().setFromEuler(new T.Euler(x, y, 0)));
const camCara = new T.PerspectiveCamera(92, 1, .05, 400), camPlana = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), escPez = new T.Scene(); let rtCara = null, pezSirve = true;
const uPez = { c: { value: new T.Vector2() }, f: { value: 1 }, d: { value: 0 }, m: { value: .5 / Math.tan(MARGEN) }, cara: { value: 0 }, t: { value: null } };
{ const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: uPez, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform vec2 c;uniform float f,d,m;uniform int cara;uniform sampler2D t;
  void main(){vec3 v=normalize(vec3((gl_FragCoord.xy-c)/f,d+1.));vec3 p=(d*v.z+sqrt(max(0.,d*d*v.z*v.z-d*d+1.)))*v-vec3(0.,0.,d);vec3 a=abs(p);int k;vec2 u;
  if(p.z>=a.x&&p.z>=a.y){k=0;u=p.xy/p.z;}
  else if(a.y>=a.x){if(p.y>0.){k=1;u=vec2(p.x,-p.z)/a.y;}else{k=2;u=vec2(p.x,p.z)/a.y;}}
  else if(p.x>0.){k=3;u=vec2(-p.z,p.y)/a.x;}else{k=4;u=vec2(p.z,p.y)/a.x;}
  if(k!=cara)discard;gl_FragColor=texture2D(t,u*m+.5);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); q.frustumCulled = false; escPez.add(q); }
/* Textura donde se dibuja cada cara. Es una sola para gastar poca memoria. Si el equipo no la admite, prueba una más simple */
function texturaCara(lado) {
  if (rtCara && rtCara.width === lado) return true; rtCara?.dispose(); const gl = rend.getContext();
  for (const [type, samples] of [[T.HalfFloatType, liviano ? 2 : 4], [T.HalfFloatType, 0]]) {
    rtCara = new T.WebGLRenderTarget(lado, lado, { type, samples }); rend.setRenderTarget(rtCara); const bien = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; rend.setRenderTarget(null);
    if (bien) { uPez.t.value = rtCara.texture; return true; } rtCara.dispose(); }
  rtCara = null; return pezSirve = false;
}
/* Píxeles por unidad, curvatura y centro de la lente actual */
function optica() {
  const h = lienzo.clientHeight, e = suave(Math.min(1, Math.max(0, den.pez))), a = den.ang * Math.PI / 180, f0 = areaV.h / 2 / Math.tan(den.fov * Math.PI / 360), f1 = Math.max(areaV.w, areaV.h) / 2 / (2 * Math.tan(a / 2));
  return { d: e, f: Math.exp(Math.log(f0) * (1 - e) + Math.log(f1) * e), cx: areaV.x + areaV.w / 2, cy: areaV.y + areaV.h / 2, h };
}
/* Dirección, vista desde la cámara, del punto (x, y) de la pantalla */
function direccion(x, y, o, v) { v.set((x - o.cx) / o.f, (o.cy - y) / o.f, o.d + 1).normalize(); const t = o.d * v.z + Math.sqrt(Math.max(0, o.d * o.d * v.z * v.z - o.d * o.d + 1)); v.multiplyScalar(t); v.z -= o.d; return v.normalize(); }
function dibujarPez() {
  const o = optica(), w = innerWidth, dpr = rend.getPixelRatio(), usa = [true, false, false, false, false], v = new T.Vector3();
  for (let i = 0; i <= 16; i++) for (const [x, y] of [[w * i / 16, 0], [w * i / 16, o.h], [0, o.h * i / 16], [w, o.h * i / 16]]) { direccion(x, y, o, v); const ax = Math.abs(v.x), ay = Math.abs(v.y); if (v.z >= Math.max(ax, ay) * 1.02) continue; if (ay >= ax * .97) usa[v.y > 0 ? 1 : 2] = true; if (ax >= ay * .97) usa[v.x > 0 ? 3 : 4] = true; }
  const lado = liviano ? (dpr > 1.3 ? 1024 : 768) : 1400; if (!texturaCara(lado)) { rend.render(esc, cam); return; }
  camCara.position.copy(cam.position); uPez.c.value.set(o.cx * dpr, (o.h - o.cy) * dpr); uPez.f.value = o.f * dpr; uPez.d.value = o.d; let primera = true;
  CARAS.forEach((giro, i) => { if (!usa[i]) return; camCara.quaternion.copy(cam.quaternion).multiply(giro); camCara.updateMatrixWorld();
    rend.setRenderTarget(rtCara); rend.render(esc, camCara); rend.setRenderTarget(null); uPez.cara.value = i; rend.autoClear = primera; rend.render(escPez, camPlana); rend.autoClear = true; primera = false; });
}

/* ---- caminar con doble toque ---- */
let estoy = null, ruta = null; const rayoPaso = new T.Raycaster();
const solidos = () => { const { u, k } = estoy, i = ORDEN.indexOf(k); return ORDEN.slice(Math.max(0, i - 1), i + u.niveles + 1).flatMap(o => (piezas[o] || []).flatMap(p => { const l = []; p.o.traverse(m => { if (m.isMesh && !/vidrio|cortina|planta/.test(m.material.name)) l.push(m); }); return l; })); };
/* Índice del espacio donde está (x, fondo). Un pasillo cuenta como el espacio más cercano */
function espacioEn(u, nivel, lista, x, y) {
  const r = /-02$/.test(u.tipo); let mejor = 0, dm = 1e9;
  PUNTOS[u.tipo][nivel].forEach(([px, py], i) => { const e = lista[i]; if (!e) return; if (r) px = W - px; const dx = Math.abs(x - px), dy = Math.abs(y - py), d = Math.hypot(Math.max(0, dx - (e.ancho || 3) / 2), Math.max(0, dy - (e.largo || 3.6) / 2)) + Math.hypot(dx, dy) * .02; if (d < dm) { dm = d; mejor = i; } }); return mejor;
}
const enHuella = (u, x, y, m) => huella(u).some(([a, b, c, d]) => x > a + m && x < b - m && y > c + m && y < d - m) || u.id === '1001' && x > 1 && x < 6.5 && y > .2 && y < 4.2;
/* Mapa de paso de la unidad: 0 libre, 1 sobre un mueble bajo, 2 muro. Sale de pasos.js */
const mapas = {}, MP = window.DUO_PASOS;
function mapa(u, nivel) {
  const c = u.id + nivel; if (mapas[c]) return mapas[c]; const t = MP.g[u.tipo][nivel], g = new Uint8Array(MP.nx * MP.ny); let n = 0;
  for (const [, l, k] of t.matchAll(/([ABC])([0-9a-z]+)/g)) { const fin = n + parseInt(k, 36); g.fill(l === 'A' ? 0 : l === 'B' ? 1 : 2, n, fin); n = fin; }
  for (let i = 0; i < g.length; i++) if (!enHuella(u, i % MP.nx * MP.p, Math.floor(i / MP.nx) * MP.p + MP.y0, .2)) g[i] = 2; return mapas[c] = g;
}
/* Camino más corto desde (x0, y0) hasta la celda libre más próxima a (x1, y1). Rodea muros y evita muebles */
function trazar(g, x0, y0, x1, y1) {
  const { nx, ny, p } = MP, cel = (x, y) => [Math.round(x / p), Math.round((y - MP.y0) / p)], [a, b] = cel(x0, y0); let ini = -1, dm = 1e9;
  for (let j = Math.max(0, b - 7); j <= Math.min(ny - 1, b + 7); j++) for (let i = Math.max(0, a - 7); i <= Math.min(nx - 1, a + 7); i++) { const d = (i - a) ** 2 + (j - b) ** 2; if (g[j * nx + i] < 2 && d < dm) { dm = d; ini = j * nx + i; } }
  if (ini < 0) return null; const costo = new Float32Array(g.length).fill(1e9), de = new Int32Array(g.length).fill(-1), cubos = [[ini]]; costo[ini] = 0;
  for (let c = 0; c < cubos.length; c++) for (const n of cubos[c] || []) { if (Math.round(costo[n] * 2) < c) continue; const i = n % nx, j = (n - i) / nx;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const q = i + dx, s = j + dy, m = s * nx + q; if (!dx && !dy || q < 0 || s < 0 || q >= nx || s >= ny || g[m] === 2 || g[j * nx + q] === 2 || g[s * nx + i] === 2) continue;
      const v = costo[n] + (dx && dy ? 1.5 : 1) * (g[m] ? 6 : 1); if (v < costo[m]) { costo[m] = v; de[m] = n; (cubos[Math.round(v * 2)] ??= []).push(m); } } }
  let fin = -1; dm = 1e9; for (let n = 0; n < g.length; n++) if (!g[n] && costo[n] < 1e9) { const d = Math.hypot(n % nx * p - x1, Math.floor(n / nx) * p + MP.y0 - y1); if (d < dm) { dm = d; fin = n; } }
  if (fin < 0) return null; const l = []; for (let n = fin; n >= 0; n = de[n]) l.push([n % nx * p, Math.floor(n / nx) * p + MP.y0]); l.reverse();
  /* quita los quiebres que sobran sin volver a pasar por un muro ni por más muebles */
  const val = q => g[cel(...q)[1] * nx + cel(...q)[0]], recto = (i, k) => { let s = 0; for (let m = i; m <= k; m++) s = Math.max(s, val(l[m])); const n = Math.ceil(Math.hypot(l[k][0] - l[i][0], l[k][1] - l[i][1]) / (p / 2)); for (let m = 1; m < n; m++) if (val([l[i][0] + (l[k][0] - l[i][0]) * m / n, l[i][1] + (l[k][1] - l[i][1]) * m / n]) > s) return false; return true; };
  const r = [[x0, y0]]; for (let i = 0; i < l.length - 1;) { let k = l.length - 1; while (k > i + 1 && !recto(i, k)) k--; r.push(l[k]); i = k; } return { puntos: r, falta: dm };
}
/* Lleva a la persona hacia lo que tocó. Devuelve { esp } si camina o { nivel, entrar } si hay que pasar a otro lugar */
function caminar(x, y, tipo) {
  if (!estoy || mez < .9) return null; const { u, nivel, k } = estoy, z0 = zPiso(k), dir = new T.Vector3(); if (u.id === 'local' && den.z > .5) return { nivel, entrar: 2 };
  if (den.pez > .01 && pezSirve) { direccion(x, y, optica(), dir); dir.z *= -1; dir.applyQuaternion(cam.quaternion); rayoPaso.set(cam.position, dir); }
  else { pt.set(x / innerWidth * 2 - 1, 1 - y / lienzo.clientHeight * 2); rayoPaso.setFromCamera(pt, cam); dir.copy(rayoPaso.ray.direction); }
  rayoPaso.far = 30; const g = rayoPaso.intersectObjects(solidos(), false)[0], largo = Math.hypot(dir.x, dir.z); let ex, ey;
  if (g) { ex = g.point.x; ey = -g.point.z; const alto = g.point.y - z0;
    /* dúplex: la escalera o el balcón del estudio llevan arriba, y lo que se ve abajo lleva abajo */
    if (u.niveles > 1 && nivel === 0 && ey > 1.8 && (g.object.material.name === 'verde' && ey < 8.5 || alto > 2.45 && alto < 4.2 && ey > 4.8)) return { nivel: 1, entrar: ey < 8.2 ? 3 : espacioEn(u, 1, tipo.niveles[1].espacios, ex, ey) };
    if (nivel === 1 && alto < -.35) return { nivel: 0, entrar: espacioEn(u, 0, tipo.niveles[0].espacios, ex, ey) }; }
  if (!g || g.point.y > z0 + 2.2) { if (largo < .2) return null; const d = Math.min(2.5, g ? Math.max(.6, Math.hypot(ex - den.x, -ey - den.z)) : 2.5); ex = den.x + dir.x / largo * d; ey = -den.z - dir.z / largo * d; }
  const lista = tipo.niveles[nivel].espacios, aqui = espacioEn(u, nivel, lista, den.x, -den.z), alla = espacioEn(u, nivel, lista, ex, ey), t = trazar(mapa(u, nivel), den.x, -den.z, ex, ey);
  if (!t || t.falta > 1.6 && alla !== aqui) return { nivel, entrar: alla };
  let l = 0; const tramos = []; for (let i = 1; i < t.puntos.length; i++) { const a = t.puntos[i - 1], b = t.puntos[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > 1e-3) tramos.push({ a, b, de: l, d }); l += d; }
  const f = t.puntos[t.puntos.length - 1], vista = Math.hypot(ex - f[0], ey - f[1]) > .3 ? [ex, ey] : null;
  ruta = { tramos, l, s: 0, t: 0, dura: Math.min(3, .45 + l / 2.4), gira: true, vista }; denM.in = -.08; sucio = true; if (calmo) avanzar(9);
  return { esp: espacioEn(u, nivel, lista, f[0], f[1]) };
}
const enRuta = s => { const q = ruta.tramos.find(q => s <= q.de + q.d) || ruta.tramos[ruta.tramos.length - 1]; if (!q) return null; const r = Math.max(0, Math.min(1, (s - q.de) / q.d)); return [q.a[0] + (q.b[0] - q.a[0]) * r, q.a[1] + (q.b[1] - q.a[1]) * r]; };
function avanzar(dt) {
  ruta.t = Math.min(1, ruta.t + dt / ruta.dura); ruta.s = ruta.l * suave(ruta.t); const q = enRuta(ruta.s), fin = ruta.t >= 1; if (q) { den.x = denM.x = q[0]; den.z = denM.z = -q[1]; }
  if (ruta.gira) { const o = ruta.vista && (fin || ruta.l - ruta.s < .5) ? ruta.vista : enRuta(Math.min(ruta.l, ruta.s + .9)); if (o) { const dx = o[0] - den.x, dy = o[1] + den.z; if (Math.hypot(dx, dy) > .15) { let gi = Math.atan2(dx, dy); while (gi - den.gi > Math.PI) gi -= 2 * Math.PI; while (gi - den.gi < -Math.PI) gi += 2 * Math.PI; denM.gi = gi; } } }
  if (fin) ruta = null;
}

/* ---- bucle: solo dibuja cuando algo cambia ---- */
let ant = performance.now(), perdido = false;
/* El celular puede quitarle la memoria gráfica a la página. Se recupera sola en vez de quedar congelada */
lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); perdido = true; });
lienzo.addEventListener('webglcontextrestored', () => { perdido = false; rtCara = null; rend.shadowMap.needsUpdate = true; sucio = true; });
addEventListener('pageshow', () => sucio = true); document.addEventListener('visibilitychange', () => sucio = true);
/* Si el celular no alcanza unos 35 cuadros por segundo mientras se mueve, baja la resolución un paso */
let lentos = 0, cuenta = 0, previo = 0;
function medir(mov, t) { const ms = t - previo; previo = t; if (!mov || !listo || !liviano || ms > 400) { cuenta = lentos = 0; return; } cuenta++; if (ms > 28) lentos++; if (cuenta < 24) return; const r = rend.getPixelRatio(); if (lentos > 14 && r > 1.05) { rend.setPixelRatio(Math.max(1, r * .82)); talla(); } cuenta = lentos = 0; }
const dibujar = () => plena && den.pez > .004 && pezSirve ? dibujarPez() : rend.render(esc, cam);
function cuadro(t) {
  requestAnimationFrame(cuadro); if (perdido) return; /* va primero: un error en un cuadro no detiene la escena */
  const dt = Math.min(.05, (t - ant) / 1000); ant = t; let mov = false; const k = calmo ? 1 : 1 - Math.exp(-dt * 5.2), kd = calmo ? 1 : 1 - Math.exp(-dt * 7);
  for (const p in est) { const d = meta[p] - est[p]; if (Math.abs(d) > 1e-4) { est[p] += d * k; mov = true; } else est[p] = meta[p]; }
  if (ruta) { avanzar(dt); mov = true; }
  for (const p in den) { const d = denM[p] - den[p]; if (Math.abs(d) > 1e-4) { den[p] += d * kd; mov = true; } else den[p] = denM[p]; }
  if (tapa > 0) { tapa = Math.max(0, tapa - dt / .55); foto.style.opacity = suave(tapa); if (!tapa) foto.style.visibility = 'hidden'; }
  for (const p in area) { const d = area[p] - areaV[p]; if (calmo || plena || Math.abs(d) < .5) { if (d) { areaV[p] = area[p]; mov = true; } } else { areaV[p] += d * k; mov = true; } }
  /* se acerca desde arriba y, antes de tocar los muros, se funde con la vista de adentro, que ya tiene la lente puesta */
  if (mezM === 1 && mez < 1 && mez > .6) { fundir(); mez = 1; Object.assign(den, denM); areaV = { ...area }; mov = true; }
  if (mez !== mezM) { const paso = calmo ? 1 : dt / 1.15; mez = mezM > mez ? Math.min(mezM, mez + paso * 1.05) : Math.max(mezM, mez - paso * 1.3); mov = true; }
  const pl = mezM === 1 && mez > .86; if (pl !== plena) { plena = pl; animando = 1; rend.shadowMap.needsUpdate = true; tintar(); }
  if (listo && (mov || sucio || animando)) { const era = animando; animando = actualizarPisos(dt) ? 1 : 0; if (era && !animando) rend.shadowMap.needsUpdate = true; const d = suave(mez); ambiente(est.noche * (1 - d) + .3 * d, d); encuadre(); domo.position.copy(cam.position).setY(0); cam.updateMatrixWorld(); moverRotulos(); dibujar(); sucio = animando || mov; }
  medir(mov, t);
}

/* ---- carga ---- */
/* Una textura que falla se pide dos veces más. Si tampoco llega, el modelo se muestra sin ella */
function textura(url, n = 0) { return new Promise((ok, no) => new T.TextureLoader().load(url, x => { x.flipY = false; x.colorSpace = T.SRGBColorSpace; x.channel = 1; x.anisotropy = 8; ok(x); }, undefined, no)).catch(() => n < 2 ? new Promise(r => setTimeout(r, 500 * (n + 1))).then(() => textura(url, n + 1)) : null); }
/* Descarga el .glb; si el sitio no lo entrega, usa la copia en .js */
async function modelo(cg, progreso) {
  let buf;
  try { const r = await fetch('modelo/duo45.glb'); if (!r.ok) throw 0; const partes = [], l = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; partes.push(value); progreso(n += value.length); }
    buf = await new Blob(partes).arrayBuffer(); if (new TextDecoder().decode(new Uint8Array(buf, 0, 4)) !== 'glTF') throw 0; }
  catch { await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'modelo/duo45.glb.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); buf = Uint8Array.from(atob(window.DUO_GLB), c => c.charCodeAt(0)).buffer; }
  return cg.parseAsync(buf, 'modelo/');
}
async function cargar(datos, unidades, progreso) {
  const cg = new T.GLTFLoader(); cg.setMeshoptDecoder(T.MeshoptDecoder); const tipos = ['nivel1', 'nivel2', 'estudio', 'piso10', 'local', 'semi'];
  const [g, ...luces] = await Promise.all([modelo(cg, progreso), ...tipos.map(n => textura(`modelo/luz_${n}.jpg`))]);
  const luz = Object.fromEntries(tipos.map((n, i) => [n, luces[i]])), memo = {}, clave = { semisotano: 'semi', local: 'local', cubierta: 'cubierta' };
  g.scene.traverse(o => { if (!o.isMesh) return; let p = o; while (p.parent && p.parent !== g.scene) p = p.parent; const tipo = p.userData.tipo, n = o.material.name, id = tipo + '|' + n + '|' + !!o.geometry.attributes.uv1;
    if (!memo[id]) { const m = memo[id] = o.material.clone(); if (m.map) m.map.anisotropy = 8;
      if (luz[tipo] && o.geometry.attributes.uv1) { m.lightMap = luz[tipo]; mats.push(m);
        /* unos rincones quedaron sin luz calculada (techo del baño alto de los dúplex, baño del 1002): por dentro llevan una luz mínima */
        m.onBeforeCompile = s => { s.uniforms.minima = uMinima; s.fragmentShader = 'uniform float minima;\n' + s.fragmentShader.replace('#include <lights_fragment_maps>', T.ShaderChunk.lights_fragment_maps.replace('lightMapTexel.rgb', '(lightMapTexel.rgb + vec3(1.25, .98, .66) * max(0., minima - dot(lightMapTexel.rgb, vec3(.333))))')); }; }
      if (n === 'vidrio') { m.transparent = true; m.opacity = .11; m.depthWrite = false; m.color.set(0x9fc0e8); m.roughness = .05; }
      if (n === 'cortina') { m.emissive.set(0xffb95e); m.emissiveIntensity = .55; m.side = T.DoubleSide; cortinas.push(m); }
      if (n === 'lampara') { m.emissive.set(0xffc27a); m.emissiveIntensity = 2.2; m.toneMapped = true; }
      if (n === 'planta' || n === 'vidrio') m.side = T.DoubleSide; if (n === 'dorado') { m.metalness = .1; m.emissive.set(0x6b4708); }
      if (m.metalness > .1 && n !== 'dorado') m.metalness = .1; }
    o.material = memo[id]; o.castShadow = n !== 'vidrio' && tipo !== 'semi'; o.receiveShadow = n !== 'vidrio'; });
  for (const p of [...g.scene.children]) { const m = /^piso(\d+)$/.exec(p.name), k = m ? +m[1] : clave[p.name]; p.userData.y = p.position.y; if (p.name === 'vecinos') vecinos = p; if (p.name === 'entorno') entorno = p; if (p.name === 'frente') frente = p;
    if (k) { grupos[k] = p; piezas[k] = p.children.map(o => { const q = /_(lo|hi|ex|hx)_(izq|der|com)/.exec(o.name); return { o, y: o.position.y, capa: q ? (q[1] === 'hx' ? 'hi' : q[1]) : '', zona: q ? q[2] : 'com' }; }); } }
  esc.add(g.scene); if (luces.some(Boolean)) luces.forEach(x => x && rend.initTexture(x)); crearCajas(unidades); crearCupos(datos.parqueaderos); talla();
  /* deja listos los sombreadores de la lente para que la primera entrada no se trabe */
  if (texturaCara(liviano ? rend.getPixelRatio() > 1.3 ? 1024 : 768 : 1400)) { rend.setRenderTarget(rtCara); rend.compile(esc, camCara); rend.setRenderTarget(null); rend.compile(escPez, camPlana); }
  listo = true; animando = 1; tintar();
}
const rayo = new T.Raycaster(), pt = new T.Vector2();
/* Devuelve la unidad bajo el puntero, o null */
function tocar(x, y) { if (!listo || !tocables || aislada || mezM) return null; pt.set(x / innerWidth * 2 - 1, 1 - y / lienzo.clientHeight * 2); cam.updateMatrixWorld(); rayo.setFromCamera(pt, cam);
  const r = rayo.intersectObjects(Object.values(cajas).filter(g => g.visible).flatMap(g => g.children.filter(c => c.isMesh && c.visible)), false)[0]; return r ? r.object.userData.id : null; }

/* Índice del espacio cuyo rótulo está más cerca del punto tocado, o -1 */
function cercano(x, y) { let mejor = -1, dm = 150; rot.forEach(([, a, b, z], i) => { v3.set(a, z, -b).project(cam); const d = Math.hypot((v3.x + 1) * innerWidth / 2 - x, (1 - v3.y) * lienzo.clientHeight / 2 - y); if (d < dm) { dm = d; mejor = i; } }); return mejor; }

addEventListener('resize', talla); requestAnimationFrame(cuadro);
window.Escena = { cargar, abrir, aislar, meta, zPiso, movil, tocar, rotularEspacios, rotularUnidades, etiquetaPiso, quitarRotulos, entrar, salir, mirar, lente, amplia, caminar, cercano, W,
  area: a => { area = a; sucio = true; }, saltar: () => { Object.assign(est, meta); areaV = { ...area }; sucio = true; },
  modo: (m, t) => { tocables = t; if (modoTinte !== m) { modoTinte = m; tintar(); } }, resaltar: ids => { const a = [...(encima || [])].join(), b = (ids || []).join(); if (a !== b) { encima = new Set(ids || []); tintar(); } },
  filtro: f => { filtroVis = f; tintar(); } };
})();
