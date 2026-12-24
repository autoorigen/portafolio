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
const movil = () => innerWidth <= 860;
rend.setPixelRatio(Math.min(devicePixelRatio, movil() ? 1.75 : 2));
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
sol.position.set(-26, 44, 30); sol.target.position.set(W / 2, 12, -8); sol.castShadow = true; sol.shadow.mapSize.setScalar(movil() ? 1024 : 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .05;
Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 5, far: 110 }); esc.add(hemi, sol, sol.target);
esc.fog = new T.Fog(0xffffff, 60, 170);
/* luces de selección: una por lado del edificio */
const foco = { izq: new T.PointLight(0xffffff, 0, 11, 1.6), der: new T.PointLight(0xffffff, 0, 11, 1.6) }; esc.add(foco.izq, foco.der);

const C = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);
const mats = [], cortinas = [];
function ambiente(n, d) {
  uCielo.a.value.copy(C(0x5d93e0, 0x141a35, n)); uCielo.b.value.copy(C(0xcfe2f7, 0x4a4a72, n)); uCielo.n.value = n; esc.fog.color.copy(C(0xb9d0ee, 0x34365a, n));
  hemi.color.copy(C(C(0xbfd4ff, 0x7d8cc9, n), 0xfff1df, d * .8)); hemi.groundColor.copy(C(0x9a8e95, 0x3c3444, n)); hemi.intensity = (1.05 - .62 * n) * (1 - .35 * d);
  sol.color.copy(C(0xffd9b3, 0x9fb0ff, n)); sol.intensity = 1.8 - 1.35 * n;
  for (const m of mats) m.lightMapIntensity = (.8 +   .15 * n + .12 * d) * 2.5 * Math.PI; for (const m of cortinas) m.emissiveIntensity = .55 - .47 * d;
}

/* ---- estado ---- */
const grupos = {}, piezas = {}, cajas = {};
const est = { az: -.35, el: .1, alto: 34, ancho: 12, x: W / 2, y: 15, z: -4, noche: 0 }, meta = { ...est };
const den = { x: 0, y: 0, z: 0, gi: 0, in: 0, fov: 66, pez: 0, ang: 74 }, denM = { ...den }; let mez = 0, mezM = 0, plena = false, ojoPez = true;
let abierto = null, aislada = null, sucio = true, listo = false, area = { x: 0, y: 0, w: 1, h: 1 }, filtroVis = null, modoTinte = 'nada', encima = null, animando = 0, tocables = false;
let vecinos = null, entorno = null, frente = null; const levante = {}; ORDEN.forEach(k => levante[k] = { y: 0, m: 0 });

const suave = t => t * t * (3 - 2 * t), P0 = new T.Vector3(), T0 = new T.Vector3(), P1 = new T.Vector3(), T1 = new T.Vector3();
function encuadre() {
  const w = innerWidth, h = lienzo.clientHeight, f0 = 32 * Math.PI / 360, tan = Math.tan(f0), k = suave(mez);
  const d = Math.max(est.alto / (2 * tan * area.h / h), est.ancho / (2 * tan * area.w / h));
  const ce = Math.cos(est.el); P0.set(est.x + d * Math.sin(est.az) * ce, Math.max(est.y + d * Math.sin(est.el), .9), est.z + d * Math.cos(est.az) * ce); T0.set(est.x, est.y, est.z);
  if (k > 0) { P1.set(den.x, den.y, den.z); T1.set(den.x + 4 * Math.sin(den.gi) * Math.cos(den.in), den.y + 4 * Math.sin(den.in), den.z - 4 * Math.cos(den.gi) * Math.cos(den.in)); P0.lerp(P1, k); T0.lerp(T1, k); }
  cam.position.copy(P0); cam.lookAt(T0); const f1 = Math.atan(Math.tan(den.fov * Math.PI / 360) * h / area.h); cam.fov = (f0 + (f1 - f0) * k) * 360 / Math.PI; cam.near = k > .4 ? .05 : .5;
  cam.setViewOffset(w, h, w / 2 - (area.x + area.w / 2), h / 2 - (area.y + area.h / 2), w, h);
  esc.fog.near = (d + 25) * (1 - k) + 50 * k; esc.fog.far = (d + 150) * (1 - k) + 170 * k;
}
function talla() { const h = lienzo.clientHeight; rend.setSize(innerWidth, h, false); cam.aspect = innerWidth / h; cam.updateProjectionMatrix(); sucio = true; }

function abrir(k) { if (abierto === k) return; abierto = k; const i = k == null ? 99 : ORDEN.indexOf(k); ORDEN.forEach((o, j) => levante[o].m = j > i ? 15 + (j - i) * .9 : 0); animando = 1; tintar(); }
function aislar(u) { if (aislada === u) return; aislada = u; animando = 1; tintar(); }
/* Decide qué piezas se ven. Dentro de un espacio el edificio está completo, para que haya techo y vista. */
function actualizarPisos(dt) {
  let mov = false; const i = abierto == null ? 99 : ORDEN.indexOf(abierto), u = !plena && aislada, base = u && (u.id === 'local' || u.id === 'semi' ? u.id : u.piso);
  ORDEN.forEach((o, j) => { const l = levante[o], g = grupos[o]; if (!g) return;
    const v = calmo || u ? 1 : 1 - Math.exp(-dt * (l.m ? 4.2 : 5.5)); if (Math.abs(l.m - l.y) > .01) { l.y += (l.m - l.y) * v; mov = true; } else l.y = l.m;
    g.position.y = g.userData.y + (plena ? 0 : l.y);
    const dentroDe = u ? j <= i && j >= ORDEN.indexOf(base) : plena || !(l.m && l.y > l.m * .82); g.visible = dentroDe;
    for (const p of piezas[o]) { if (p.capa === 'hi') p.o.position.y = p.y - .004; p.o.visible = plena || (!(p.capa === 'hi' && j === i) && (!u || u.lado === 'todo' ? !(u && p.capa === '') || o === 'semi' : p.zona === u.lado)); } });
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
  for (const u of us) { const n = typeof u.piso === 'number' && u.id !== 'local' ? u.piso : u.id, z = zPiso(n), h = u.id === 'local' ? 2.95 : u.id === 'semi' ? 2.5 : HP * u.niveles, col = BLANCO, m = matLuz(col), g = new T.Group();
    for (const q of huella(u)) for (const corta of [0, 1]) { const b = bloque(...q, z - .12, corta ? z + CORTE + .03 : z + h - .24, m); b.userData = { id: u.id, corta }; b.renderOrder = 3; g.add(b);
      const l = new T.LineSegments(new T.EdgesGeometry(b.geometry), new T.LineBasicMaterial({ color: col, transparent: true, opacity: 0, toneMapped: false, fog: false })); l.position.copy(b.position); l.renderOrder = 4; l.userData = { corta }; g.add(l); }
    g.userData = { m, u, n, z, h }; cajas[u.id] = g; esc.add(g); }
}
function crearCupos(P) { for (const k in CUPOS) CUPOS[k].slice(0, P[k].cupos).forEach(q => { const m = matLuz(BLANCO); m.opacity = .20; const b = bloque(...q, -1.285, -1.27, m); b.renderOrder = 3; cuposG.add(b);
  const l = new T.LineSegments(new T.EdgesGeometry(b.geometry), new T.LineBasicMaterial({ color: BLANCO, toneMapped: false, fog: false })); l.position.copy(b.position); cuposG.add(l); }); }
/* encima: conjunto de ids resaltados. modoTinte: nada (portada), suave (explorador), piso (planta abierta) */
function tintar() {
  const hay = encima && encima.size, luz = { izq: null, der: null };
  for (const id in cajas) { const g = cajas[id], { u, m, n, z, h } = g.userData, on = hay && encima.has(id), enPiso = modoTinte === 'piso' && abierto === n;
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
function rotularUnidades(us, texto, clic) { quitarRotulos(); for (const u of us) { const x = u.id === '1001' ? 2.2 : u.lado === 'izq' ? 1.9 : W - 1.9, y = u.id === '1002' ? 11.6 : u.id === '1001' ? 3.6 : 7; rotulo(u.id, texto(u), x, y, zPiso(abierto) + 1.6, 'unidad', () => clic(u)); } }
function etiquetaPiso(titulo, sub, id) { quitarRotulos(); const g = cajas[id].userData; rotulo(titulo, sub, W + .3, -.3, Math.max(.6, g.z + Math.min(g.h, 5.2) / 2), 'piso'); }
function moverRotulos() {
  const w = innerWidth, h = lienzo.clientHeight, puestos = [];
  for (const [s, x, y, z] of rot) { v3.set(x, z, -y).project(cam); let px = (v3.x + 1) * w / 2, py = (1 - v3.y) * h / 2; const bw = s.offsetWidth / 2 + 2, bh = s.offsetHeight / 2 + 2;
    if (s.className === 'piso') { px = Math.min(px + bw + 14, w - bw - 6); s.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`; s.style.visibility = 'visible'; continue; }
    s.style.transform = `translate(${px}px,${py}px) translate(-50%,-50%)`; const choca = puestos.some(p => Math.abs(p[0] - px) < p[2] + bw && Math.abs(p[1] - py) < p[3] + bh), dentroA = px - bw > area.x - 4 && px + bw < area.x + area.w + 4 && py > area.y;
    const v = !animando && abierto != null && mez < .02 && dentroA && !choca; s.style.visibility = v ? 'visible' : 'hidden'; if (v) puestos.push([px, py, bw, bh]); }
}

/* ---- entrar a un espacio ---- */
function entrar(u, nivel, i) {
  const p = OJOS[u.tipo][nivel][i], k = u.id === 'local' || u.id === 'semi' ? u.id : u.piso + nivel, z = zPiso(k), r = /-02$/.test(u.tipo), X = x => r ? W - x : x;
  denM.x = X(p[0]); denM.z = -p[1]; denM.y = z + p[2]; const dx = X(p[3]) - X(p[0]), dy = p[4] - p[1], dz = p[5] - p[2]; let g = Math.atan2(dx, dy); if (mezM) { while (g - den.gi > Math.PI) g -= 2 * Math.PI; while (g - den.gi < -Math.PI) g += 2 * Math.PI; }
  denM.gi = g; denM.in = Math.atan2(dz, Math.hypot(dx, dy)) * .8; denM.fov = 68; denM.ang = 74; denM.pez = ojoPez ? 1 : 0; estoy = { u, nivel, k }; if (!mezM || calmo) Object.assign(den, denM); mezM = 1; sucio = true;
}
const salir = () => { if (mezM) { mezM = 0; denM.pez = 0; estoy = null; sucio = true; } };
const mirar = (dg, di) => { denM.gi += dg; denM.in = Math.max(-1.1, Math.min(1.1, denM.in + di)); sucio = true; }, lente = f => { denM.fov = Math.max(38, Math.min(86, denM.fov * f)); denM.ang = Math.max(46, Math.min(80, denM.ang * (1 + (f - 1) * .6))); sucio = true; };
const amplia = si => { ojoPez = si; if (mezM) denM.pez = si ? 1 : 0; sucio = true; };

/* ---- lente ojo de pescado ----
   Se dibujan solo las caras de 90° que la pantalla necesita (en un celular vertical: frente, arriba y abajo) y un
   sombreador las une. d = 0 es una lente normal y d = 1 una estereográfica, por eso el paso entre las dos es continuo. */
const MARGEN = 46 * Math.PI / 180, CARAS = [[0, 0], [Math.PI / 2, 0], [-Math.PI / 2, 0], [0, -Math.PI / 2], [0, Math.PI / 2]].map(([x, y]) => ({ giro: new T.Quaternion().setFromEuler(new T.Euler(x, y, 0)), rt: null }));
const camCara = new T.PerspectiveCamera(92, 1, .05, 400), camPlana = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), escPez = new T.Scene();
const uPez = { c: { value: new T.Vector2() }, f: { value: 1 }, d: { value: 0 }, m: { value: .5 / Math.tan(MARGEN) }, t0: { value: null }, t1: { value: null }, t2: { value: null }, t3: { value: null }, t4: { value: null } };
{ const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: uPez, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform vec2 c;uniform float f,d,m;uniform sampler2D t0,t1,t2,t3,t4;
  void main(){vec3 v=normalize(vec3((gl_FragCoord.xy-c)/f,d+1.));vec3 p=(d*v.z+sqrt(max(0.,d*d*v.z*v.z-d*d+1.)))*v-vec3(0.,0.,d);vec3 a=abs(p);
  if(p.z>=a.x&&p.z>=a.y)gl_FragColor=texture2D(t0,p.xy/p.z*m+.5);
  else if(a.y>=a.x)gl_FragColor=p.y>0.?texture2D(t1,vec2(p.x,-p.z)/a.y*m+.5):texture2D(t2,vec2(p.x,p.z)/a.y*m+.5);
  else gl_FragColor=p.x>0.?texture2D(t3,vec2(-p.z,p.y)/a.x*m+.5):texture2D(t4,vec2(p.z,p.y)/a.x*m+.5);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }` })); q.frustumCulled = false; escPez.add(q); }
/* Píxeles por unidad, curvatura y centro de la lente actual */
function optica() {
  const h = lienzo.clientHeight, e = suave(Math.min(1, Math.max(0, den.pez))), a = den.ang * Math.PI / 180, f0 = area.h / 2 / Math.tan(den.fov * Math.PI / 360), f1 = Math.max(area.w, area.h) / 2 / (2 * Math.tan(a / 2));
  return { d: e, f: Math.exp(Math.log(f0) * (1 - e) + Math.log(f1) * e), cx: area.x + area.w / 2, cy: area.y + area.h / 2, h };
}
/* Dirección, vista desde la cámara, del punto (x, y) de la pantalla */
function direccion(x, y, o, v) { v.set((x - o.cx) / o.f, (o.cy - y) / o.f, o.d + 1).normalize(); const t = o.d * v.z + Math.sqrt(Math.max(0, o.d * o.d * v.z * v.z - o.d * o.d + 1)); v.multiplyScalar(t); v.z -= o.d; return v.normalize(); }
function dibujarPez() {
  const o = optica(), w = innerWidth, dpr = rend.getPixelRatio(), usa = [true, false, false, false, false], v = new T.Vector3();
  for (let i = 0; i <= 16; i++) for (const [x, y] of [[w * i / 16, 0], [w * i / 16, o.h], [0, o.h * i / 16], [w, o.h * i / 16]]) { direccion(x, y, o, v); const ax = Math.abs(v.x), ay = Math.abs(v.y); if (v.z >= Math.max(ax, ay) * 1.02) continue; if (ay >= ax * .97) usa[v.y > 0 ? 1 : 2] = true; if (ax >= ay * .97) usa[v.x > 0 ? 3 : 4] = true; }
  const lado = movil() ? (dpr > 1.3 ? 1024 : 768) : 1400; camCara.position.copy(cam.position);
  CARAS.forEach((c, i) => { if (!usa[i]) return;
    if (!c.rt || c.rt.width !== lado) { c.rt?.dispose(); c.rt = new T.WebGLRenderTarget(lado, lado, { type: T.HalfFloatType, samples: movil() ? 2 : 4 }); uPez['t' + i].value = c.rt.texture; }
    camCara.quaternion.copy(cam.quaternion).multiply(c.giro); camCara.updateMatrixWorld(); rend.setRenderTarget(c.rt); rend.render(esc, camCara); });
  rend.setRenderTarget(null); uPez.c.value.set(o.cx * dpr, (o.h - o.cy) * dpr); uPez.f.value = o.f * dpr; uPez.d.value = o.d; rend.render(escPez, camPlana);
}

/* ---- caminar con doble toque ---- */
let estoy = null; const rayoPaso = new T.Raycaster();
const solidos = () => { const { u, k } = estoy, i = ORDEN.indexOf(k); return ORDEN.slice(Math.max(0, i - 1), i + u.niveles + 1).flatMap(o => (piezas[o] || []).flatMap(p => { const l = []; p.o.traverse(m => { if (m.isMesh && !/vidrio|cortina|planta/.test(m.material.name)) l.push(m); }); return l; })); };
/* Índice del espacio que contiene (x, fondo), o -1 */
function espacioEn(u, nivel, lista, x, y) {
  const r = /-02$/.test(u.tipo); let mejor = -1, dm = 9;
  PUNTOS[u.tipo][nivel].forEach(([px, py], i) => { if (r) px = W - px; const e = lista[i], dx = Math.abs(x - px), dy = Math.abs(y - py), dentro = e.ancho ? dx < e.ancho / 2 + .12 && dy < e.largo / 2 + .12 : dx < 1.9 && dy < 2.4, d = Math.hypot(dx, dy); if (dentro && d < dm) { dm = d; mejor = i; } }); return mejor;
}
const enHuella = (u, x, y, m) => huella(u).some(([a, b, c, d]) => x > a + m && x < b - m && y > c + m && y < d - m);
/* Avanza hacia el punto tocado. Si detrás de la puerta o muro tocado hay otro espacio, devuelve { entrar }; si camina, { esp }. */
function caminar(x, y, lista) {
  if (!estoy || mez < .9) return null; const { u, nivel, k } = estoy, dir = new T.Vector3();
  if (den.pez > .01) { direccion(x, y, optica(), dir); dir.z *= -1; dir.applyQuaternion(cam.quaternion); rayoPaso.set(cam.position, dir); }
  else { pt.set(x / innerWidth * 2 - 1, 1 - y / lienzo.clientHeight * 2); rayoPaso.setFromCamera(pt, cam); dir.copy(rayoPaso.ray.direction); }
  const meshes = solidos(); rayoPaso.far = 30; const g = rayoPaso.intersectObjects(meshes, false)[0]; if (!g) return null;
  const plano = new T.Vector3(dir.x, 0, dir.z), largo = plano.length(); if (largo < .05) return null; plano.divideScalar(largo);
  const suelo = g.point.y < zPiso(k) + .3, aqui = espacioEn(u, nivel, lista, den.x, -den.z); let ex = g.point.x, ez = g.point.z;
  if (!suelo) { const cerca = espacioEn(u, nivel, lista, ex - plano.x * .2, -(ez - plano.z * .2)), mas = espacioEn(u, nivel, lista, ex + plano.x * .75, -(ez + plano.z * .75)); if (mas >= 0 && mas !== cerca && mas !== aqui) return { entrar: mas }; }
  const destino = espacioEn(u, nivel, lista, ex - plano.x * .2, -(ez - plano.z * .2)); let d = Math.hypot(ex - den.x, ez - den.z) - (suelo ? 0 : .75); const falta = d;
  /* no atraviesa muros ni muebles altos que estén en el camino */
  for (const alto of [1.5, 1]) { rayoPaso.set(new T.Vector3(den.x, zPiso(k) + alto, den.z), plano); const m = rayoPaso.intersectObjects(meshes, false)[0]; if (m) d = Math.min(d, m.distance - .45); }
  /* un mueble o un muro cierra el paso: si lo tocado está en otro espacio, se entra a ese espacio */
  if (falta - d > .5 && destino >= 0 && destino !== aqui) return { entrar: destino };
  while (d > .1 && !enHuella(u, den.x + plano.x * d, -(den.z + plano.z * d), .3)) d -= .1; if (d < .25) return null;
  denM.x = den.x + plano.x * d; denM.z = den.z + plano.z * d; let gi = Math.atan2(plano.x, -plano.z); while (gi - den.gi > Math.PI) gi -= 2 * Math.PI; while (gi - den.gi < -Math.PI) gi += 2 * Math.PI; denM.gi = gi; denM.in = -.08; sucio = true;
  const esp = espacioEn(u, nivel, lista, denM.x, -denM.z); return { esp: esp < 0 ? aqui : esp };
}

/* ---- bucle: solo dibuja cuando algo cambia ---- */
let ant = performance.now();
/* Si el celular no alcanza unos 35 cuadros por segundo mientras se mueve, baja la resolución un paso */
let lentos = 0, cuenta = 0, previo = 0;
function medir(mov, t) { const ms = t - previo; previo = t; if (!mov || !listo || !movil() || ms > 400) { cuenta = lentos = 0; return; } cuenta++; if (ms > 28) lentos++; if (cuenta < 24) return; const r = rend.getPixelRatio(); if (lentos > 14 && r > 1.05) { rend.setPixelRatio(Math.max(1, r * .82)); talla(); } cuenta = lentos = 0; }
function cuadro(t) {
  const dt = Math.min(.05, (t - ant) / 1000); ant = t; let mov = false; const k = calmo ? 1 : 1 - Math.exp(-dt * 5.2), kd = calmo ? 1 : 1 - Math.exp(-dt * 7);
  for (const p in est) { const d = meta[p] - est[p]; if (Math.abs(d) > 1e-4) { est[p] += d * k; mov = true; } else est[p] = meta[p]; }
  for (const p in den) { const d = denM[p] - den[p]; if (Math.abs(d) > 1e-4) { den[p] += d * kd; mov = true; } else den[p] = denM[p]; }
  if (mez !== mezM) { const paso = calmo ? 1 : dt / 1.15; mez = mezM > mez ? Math.min(mezM, mez + paso) : Math.max(mezM, mez - paso * 1.3); mov = true; }
  const pl = mezM === 1 && mez > .86; if (pl !== plena) { plena = pl; animando = 1; rend.shadowMap.needsUpdate = true; tintar(); }
  if (listo && (mov || sucio || animando)) { const era = animando; animando = actualizarPisos(dt) ? 1 : 0; if (era) rend.shadowMap.needsUpdate = true; const d = suave(mez); ambiente(est.noche * (1 - d) + .3 * d, d); encuadre(); domo.position.copy(cam.position).setY(0); cam.updateMatrixWorld(); moverRotulos(); den.pez > .004 && mez > .5 ? dibujarPez() : rend.render(esc, cam); sucio = animando || mov; }
  medir(mov, t); requestAnimationFrame(cuadro);
}

/* ---- carga ---- */
function textura(url) { return new Promise((ok, no) => new T.TextureLoader().load(url, x => { x.flipY = false; x.colorSpace = T.SRGBColorSpace; x.channel = 1; x.anisotropy = 8; ok(x); }, undefined, no)); }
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
      if (luz[tipo] && o.geometry.attributes.uv1) { m.lightMap = luz[tipo]; mats.push(m); }
      if (n === 'vidrio') { m.transparent = true; m.opacity = .11; m.depthWrite = false; m.color.set(0x9fc0e8); m.roughness = .05; }
      if (n === 'cortina') { m.emissive.set(0xffb95e); m.emissiveIntensity = .55; m.side = T.DoubleSide; cortinas.push(m); }
      if (n === 'lampara') { m.emissive.set(0xffc27a); m.emissiveIntensity = 2.2; m.toneMapped = true; }
      if (n === 'planta' || n === 'vidrio') m.side = T.DoubleSide; if (n === 'dorado') { m.metalness = .1; m.emissive.set(0x6b4708); }
      if (m.metalness > .1 && n !== 'dorado') m.metalness = .1; }
    o.material = memo[id]; o.castShadow = n !== 'vidrio' && tipo !== 'semi'; o.receiveShadow = n !== 'vidrio'; });
  for (const p of [...g.scene.children]) { const m = /^piso(\d+)$/.exec(p.name), k = m ? +m[1] : clave[p.name]; p.userData.y = p.position.y; if (p.name === 'vecinos') vecinos = p; if (p.name === 'entorno') entorno = p; if (p.name === 'frente') frente = p;
    if (k) { grupos[k] = p; piezas[k] = p.children.map(o => { const q = /_(lo|hi|ex|hx)_(izq|der|com)/.exec(o.name); return { o, y: o.position.y, capa: q ? (q[1] === 'hx' ? 'hi' : q[1]) : '', zona: q ? q[2] : 'com' }; }); } }
  esc.add(g.scene); crearCajas(unidades); crearCupos(datos.parqueaderos); talla(); listo = true; animando = 1; tintar();
}
const rayo = new T.Raycaster(), pt = new T.Vector2();
/* Devuelve la unidad bajo el puntero, o null */
function tocar(x, y) { if (!listo || !tocables || aislada || mezM) return null; pt.set(x / innerWidth * 2 - 1, 1 - y / lienzo.clientHeight * 2); cam.updateMatrixWorld(); rayo.setFromCamera(pt, cam);
  const r = rayo.intersectObjects(Object.values(cajas).filter(g => g.visible).flatMap(g => g.children.filter(c => c.isMesh && c.visible)), false)[0]; return r ? r.object.userData.id : null; }

/* Índice del espacio cuyo rótulo está más cerca del punto tocado, o -1 */
function cercano(x, y) { let mejor = -1, dm = 150; rot.forEach(([, a, b, z], i) => { v3.set(a, z, -b).project(cam); const d = Math.hypot((v3.x + 1) * innerWidth / 2 - x, (1 - v3.y) * lienzo.clientHeight / 2 - y); if (d < dm) { dm = d; mejor = i; } }); return mejor; }

addEventListener('resize', talla); requestAnimationFrame(cuadro);
window.Escena = { cargar, abrir, aislar, meta, zPiso, movil, tocar, rotularEspacios, rotularUnidades, etiquetaPiso, quitarRotulos, entrar, salir, mirar, lente, amplia, caminar, cercano, W,
  area: a => { area = a; sucio = true; }, saltar: () => { Object.assign(est, meta); sucio = true; },
  modo: (m, t) => { tocables = t; if (modoTinte !== m) { modoTinte = m; tintar(); } }, resaltar: ids => { const a = [...(encima || [])].join(), b = (ids || []).join(); if (a !== b) { encima = new Set(ids || []); tintar(); } },
  filtro: f => { filtroVis = f; tintar(); } };
})();
