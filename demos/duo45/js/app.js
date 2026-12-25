/* Interfaz de Duo 45: recorrido, selector, ficha y guardados */
(() => {
const D = window.DUO, E = window.Escena, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (t, p = {}, ...h) => { const e = document.createElement(t); for (const k in p) k in e ? e[k] = p[k] : e.setAttribute(k, p[k]); e.append(...h.filter(x => x != null)); return e; };
const num = n => n.toLocaleString('es-CO', { minimumFractionDigits: n % 1 ? 2 : 0 }), rad = g => g * Math.PI / 180;
const SEMI = { id: 'semi', tipo: 'semi', piso: 0, niveles: 1, lado: 'todo' }, TODAS = [...D.unidades, SEMI], U = Object.fromEntries(TODAS.map(u => [u.id, u])), P = D.parqueaderos, G = D.proyecto, tipoDe = u => D.tipos[u.tipo], nombre = u => u.id === 'local' ? 'Local' : u.id === 'semi' ? 'Semisótano' : u.id;
const guarda = (k, v) => { try { localStorage.setItem('duo45.' + k, JSON.stringify(v)); } catch { } }, lee = (k, d) => { try { return JSON.parse(localStorage.getItem('duo45.' + k)) ?? d; } catch { return d; } };
let favs = lee('guardados', []).filter(i => U[i] && i !== 'semi'), filtro = 'Todos';
const CONSULTAR = 'Precio y disponibilidad: consultar', areaDe = u => u.area ? num(u.area) + ' m²' : 'Por confirmar', casillas = n => el('dd', { className: 'casillas' }, ...Array.from({ length: n }, (_, i) => el('i', { textContent: i + 1 })));

/* ---- textos que salen de los datos ---- */
$('#cupos').append(...[['carro', 'Parqueadero de carro'], ['moto', 'Parqueadero de moto']].map(([k, t]) => el('div', {}, el('dt', { textContent: t }), casillas(P[k].cupos))));
$('#incluye').append(...G.entregaIncluye.map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))));
$('#cerca').append(...G.cercania.map(t => el('li', { textContent: t }))); $('#obras').append(...G.constructor.map(t => el('li', { textContent: t })));
$('#mapa').href = G.mapa; $('#wa').href = 'https://wa.me/' + G.whatsapp;

/* ---- estado de la visita: edificio, piso, apartamento, espacio ----
   planta: piso base (2, 4, 5, 7, 8, 10, 11), 'local' o 'semi'. sel: unidad. esp: índice del espacio en el que se está. */
const V = { planta: null, sel: null, nivel: 0, esp: null };
const plantaDe = u => u.id === 'local' || u.id === 'semi' ? u.id : u.piso, enPlanta = p => TODAS.filter(u => plantaDe(u) === p), PLANTAS = [11, 10, 8, 7, 5, 4, 2, 'local', 'semi'];
const tituloPlanta = p => p === 'semi' ? 'Semisótano' : p === 'local' ? 'Piso 1' : enPlanta(p)[0].niveles === 2 ? `Pisos ${p} y ${p + 1}` : `Piso ${p}`;
const resumenPlanta = p => p === 'semi' ? 'Parqueaderos' : p === 'local' ? 'Local comercial' : enPlanta(p).map(u => u.id).join(' y ');
let actual = '', libre = null;

let origen = null; // altura del recorrido a la que se vuelve
function ir(n) {
  if (n.sel !== V.sel) origen = null;
  Object.assign(V, { planta: null, sel: null, nivel: 0, esp: null }, n);
  if (V.sel) V.planta = plantaDe(U[V.sel]); else if (V.planta === 'local' || V.planta === 'semi') V.sel = V.planta;
  libre = null; const u = U[V.sel], abierta = !!u; if (!abierta) V.esp = null;
  $('#elegir').className = 'explorador' + (V.planta ? ' con-planta' : '') + (abierta ? ' con-unidad' : '') + (V.esp != null ? ' dentro' : '');
  document.body.classList.remove('datos'); despejar(); migas(); pintarAlzado(); ficha(); barraEspacios(); $('#ficha').scrollTop = 0; escena(); if (E && E.movil() && actual === 'explorar') alExplorador();
}
function alExplorador() { const e = $('#elegir'); if (Math.abs(e.getBoundingClientRect().top) > 4) scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }); }
const abierta = () => !!V.sel;
/* Pantalla despejada: siempre dentro de un espacio y, en el celular, también con el apartamento abierto */
const despejada = () => !!E && actual === 'explorar' && !!V.sel && (V.esp != null || E.movil());
function despejar() { const si = despejada(); document.documentElement.classList.toggle('despejada', si); if (si) { alExplorador(); pintarHud(); mostrarHud(); } }

/* ---- cámara: ángulos en grados, alto y ancho visibles en metros ---- */
const z = n => E ? E.zPiso(n) : 0;
const TOMAS = E ? { calle: { az: -17, el: 1.5, alto: 41, ancho: 15, x: 3.8, y: 16.6, z: -4, noche: .22 },
  duplex2: { ab: 12, az: 18, el: 50, alto: 15, ancho: 16, x: 3.8, y: z(12), z: -7, noche: .3 }, duplex1: { ab: 11, az: -28, el: 50, alto: 15, ancho: 17, x: 3.8, y: z(11), z: -7.2, noche: .4 },
  piso10: { ab: 10, az: -24, el: 54, alto: 15, ancho: 17, x: 3.8, y: z(10), z: -7.4, noche: .5 }, estudio: { ab: 7, az: 38, el: 48, alto: 15, ancho: 18, x: 3.8, y: z(7), z: -7.4, noche: .6 },
  local: { ab: 'local', az: 34, el: 50, alto: 17.5, ancho: 20, x: 3.8, y: z('local'), z: -10.6, noche: .7 }, semi: { ab: 'semi', az: -32, el: 52, alto: 17.5, ancho: 20, x: 3.8, y: z('semi'), z: -10.6, noche: .75 },
  explorar: { az: -24, el: 9, alto: 40, ancho: 17, x: 3.8, y: 15.6, z: -6, noche: .8 } } : {};
function areaUtil(toma) { const w = innerWidth, h = innerHeight; if (E.movil()) return toma === 'explorar' && V.esp != null ? { x: 0, y: 0, w, h } : toma === 'explorar' && V.sel ? { x: 0, y: 70, w, h: h - (U[V.sel].niveles > 1 ? 200 : 150) } : toma === 'calle' ? { x: 0, y: 58, w, h: h * .6 } : toma === 'explorar' ? { x: 0, y: 104, w, h: h * .62 - 170 } : { x: 0, y: 62, w, h: Math.max(h * .34, h - ($(`[data-toma=${toma}] .placa`)?.offsetHeight || h * .4) - 84) };
  if (toma === 'explorar') { const a = $('.aire').getBoundingClientRect(); return V.esp != null ? { x: a.left, y: 0, w: a.width, h } : { x: a.left, y: 66, w: a.width, h: h - 150 }; }
  const x = Math.min(w * .5, 520); return { x, y: 30, w: w - x, h: h - 50 }; }
function apuntar(t) { for (const k of ['alto', 'ancho', 'x', 'y', 'z', 'noche']) E.meta[k] = t[k]; E.meta.az = rad(t.az); E.meta.el = rad(t.el); }
const kAbierta = () => typeof V.planta === 'number' ? V.planta + (abierta() ? V.nivel : 0) : V.planta;
function tomaBase() {
  if (!V.planta) return TOMAS.explorar; const u = U[V.sel], y = z(kAbierta()), m = E.movil();
  if (!abierta()) return { az: -20, el: 48, alto: 14.5, ancho: 13.5, x: 3.8, y, z: -7.2, noche: .85 };
  if (u.id === 'local') return { az: m ? 24 : 52, el: 44, alto: m ? 19 : 15.5, ancho: m ? 15 : 22, x: 3.8, y, z: -10, noche: .9 }; if (u.id === 'semi') return { az: m ? -24 : -52, el: 48, alto: m ? 19 : 16, ancho: m ? 15 : 22, x: 3.8, y, z: -10.4, noche: .9 };
  const der = u.lado === 'der', b = m ? { az: der ? 22 : -22, el: 54, alto: 14.8, ancho: 10.6, x: der ? 5.6 : 1.95, y, z: -7.4, noche: .9 } : { az: der ? 56 : -56, el: 46, alto: 11.6, ancho: 17.6, x: der ? 5.6 : 1.95, y, z: -7.4, noche: .9 };
  if (u.id === '1001') Object.assign(b, m ? { x: 3.7, ancho: 13 } : { x: 3.2, az: -48, ancho: 18.5, alto: 12.5 }); if (u.id === '1002') Object.assign(b, m ? { x: 5.6, z: -9.2, alto: 12 } : { z: -9.1, ancho: 14.5 }); return b;
}
/* Pone la escena de acuerdo con el estado y la sección visible */
function escena() {
  if (!E) return; if (actual !== 'explorar') { alDesplazar(); return; } const u = U[V.sel];
  E.area(areaUtil('explorar')); apuntar({ ...tomaBase(), ...libre }); E.abrir(V.planta ? kAbierta() : null); E.aislar(abierta() ? u : null); E.modo(V.planta ? abierta() ? 'fuera' : 'piso' : 'suave', true); E.resaltar(null);
  if (abierta() && V.esp == null) E.rotularEspacios(u, tipoDe(u), V.nivel, i => ir({ sel: u.id, nivel: V.nivel, esp: i })); else if (V.planta && !abierta()) E.rotularUnidades(enPlanta(V.planta), x => tipoDe(x).nombre, x => ir({ sel: x.id })); else E.quitarRotulos();
  if (V.esp != null) { E.entrar(u, V.nivel, V.esp); pista(); } else E.salir();
}

const secciones = $$('[data-toma]'), rail = $('.ascensor'), NIV = [['12', 11, 'duplex2'], ['11', 11, 'duplex1'], ['10', 10, 'piso10'], ['9', 8], ['8', 8], ['7', 7, 'estudio'], ['6', 5], ['5', 5], ['4', 4], ['3', 2], ['2', 2], ['1', 'local', 'local'], ['S', 'semi', 'semi']];
rail.append(...NIV.map(([t, p, toma]) => el('button', { textContent: t, title: `${tituloPlanta(p)}: ${resumenPlanta(p)}`, 'data-t': toma || '', 'aria-label': `${t === 'S' ? 'Semisótano' : 'Piso ' + t}, ${resumenPlanta(p)}`, onclick: () => { ir({ planta: p }); alExplorador(); }, onmouseenter: () => senalar(p), onmouseleave: () => senalar(null) })));
if (E) document.documentElement.classList.add('tresd'); // los textos quedan fijos y se relevan
function alDesplazar() {
  if (!E) return; const m = innerHeight * .5; let s = secciones[0]; for (const x of secciones) if (x.getBoundingClientRect().top < m) s = x;
  const t = s.dataset.toma, ex = t === 'explorar', cambio = t !== actual, r = s.getBoundingClientRect(), p = Math.max(-1, Math.min(1, (m - r.top) / r.height * 2 - 1));
  if (cambio) { actual = t; despejar(); libre = null; senalado = null; $$('.ascensor button').forEach(a => a.classList.toggle('aqui', a.dataset.t === t)); rail.classList.toggle('oculto', ex); lienzo.style.cursor = ''; }
  const cerca = $('#elegir').getBoundingClientRect().top < innerHeight * .9; secciones.forEach(x => x.classList.toggle('activa', x === s && !ex && !cerca));
  document.body.classList.toggle('explorando', ex && r.bottom > innerHeight * .3); E.area(areaUtil(t));
  if (ex) { if (cambio) escena(); return; }
  if (cambio) { E.salir(); E.aislar(null); E.quitarRotulos(); E.resaltar(null); E.modo(enParada() ? 'piso' : 'nada', true); }
  E.abrir(TOMAS[t].ab ?? null); if (cambio && enParada()) E.rotularUnidades(enPlanta(plantaToma(t)), datoUnidad, x => elegirAqui(x.id)); const q = TOMAS[t]; apuntar(t === 'calle' ? { ...q, az: q.az + 14 * (p + 1), alto: q.alto - 19 * Math.max(0, p), y: q.y + 10 * Math.max(0, p), el: q.el + 16 * Math.max(0, p) } : { ...q, az: q.az + p * 9, el: q.el + p * 3 });
}
addEventListener('scroll', alDesplazar, { passive: true }); addEventListener('resize', () => { alDesplazar(); if (actual !== 'explorar') return; despejar(); if (V.esp != null) E.area(areaUtil('explorar')); else escena(); }); // dentro de un espacio no devuelve a la entrada

/* ---- elegir un apartamento sin salir del recorrido ---- */
const enParada = () => !!TOMAS[actual]?.ab && actual !== 'explorar', plantaToma = t => { const a = TOMAS[t].ab; return typeof a === 'number' ? enPlanta(a).length ? a : a - 1 : a; }, datoUnidad = x => tipoDe(x).nombre;
function elegirAqui(id) { const y = scrollY, a = TOMAS[actual].ab, u = U[id]; ir({ sel: id, nivel: typeof a === 'number' ? Math.max(0, a - u.piso) : 0 }); alExplorador(); origen = y; migas(); }
const volver = () => { const y = origen; ir({}); scrollTo({ top: y, behavior: 'instant' }); };
$$('[data-opciones]').forEach(c => c.append(...enPlanta(plantaToma(c.dataset.opciones)).map(u => el('button', { className: u.estado === 'vendido' ? 'v' : '', onclick: () => elegirAqui(u.id), onmouseenter: () => E?.resaltar([u.id]), onmouseleave: () => E?.resaltar(null) }, el('strong', { textContent: u.id }), el('span', { textContent: datoUnidad(u) })))));

/* ---- iluminar al pasar por encima ---- */
let senalado = null; const lienzo = $('#escena');
function senalar(p, u) { // p: planta completa; u: una unidad de la planta abierta
  if (!E) return; const c = p == null ? null : u ? 'u' + u : 'p' + p; if (c === senalado) return; senalado = c;
  if (p == null) { E.resaltar(null); if (actual === 'calle' || actual === 'explorar' && !V.planta) E.quitarRotulos(); return; }
  if (u) { E.resaltar([u]); return; } if (actual === 'explorar' && V.planta) return;
  const l = enPlanta(p); E.resaltar(l.map(x => x.id)); if (actual === 'calle' || actual === 'explorar') E.etiquetaPiso(tituloPlanta(p), resumenPlanta(p), l[0].id);
}

/* ---- selector ---- */
const TIPOS = ['Todos', 'Dúplex', 'Apartaestudio', 'Apartamento', 'Local comercial'], ETIQ = { Apartaestudio: 'Apartaestudios', 'Local comercial': 'Local' };
const pasa = u => filtro === 'Todos' ? true : tipoDe(u).nombre === filtro;
$('.filtros').append(...TIPOS.map(t => el('button', { textContent: ETIQ[t] || t, onclick: () => ponerFiltro(t), 'data-t': t })));
const alz = $('#alzado');
for (const p of PLANTAS) { const u = enPlanta(p)[0], n = el('button', { className: 'num', textContent: p === 'semi' ? 'S' : p === 'local' ? '1' : u.niveles === 2 ? `${p + 1}\n${p}` : p, 'aria-label': `Ver ${tituloPlanta(p)}`, title: `Ver ${tituloPlanta(p)}`, onclick: () => ir({ planta: p }), onmouseenter: () => senalar(p), onmouseleave: () => senalar(null) });
  n.style.gridArea = p === 'semi' ? '13/1' : p === 'local' ? '12/1' : `${14 - p - u.niveles}/1/${14 - p}`; n.dataset.p = p; alz.append(n); }
for (const u of TODAS) { const b = el('button', { textContent: u.id === 'semi' ? 'Parqueaderos' : nombre(u), 'data-id': u.id, 'aria-label': `${tipoDe(u).nombre} ${/^\d/.test(u.id) ? u.id : ''}`, onclick: () => ir({ sel: u.id }), onmouseenter: () => E?.resaltar([u.id]), onmouseleave: () => E?.resaltar(null) });
  b.style.gridArea = u.id === 'semi' ? '13/2/14/4' : u.id === 'local' ? '12/2/13/4' : `${14 - u.piso - u.niveles}/${u.lado === 'izq' ? 2 : 3}/${14 - u.piso}`; alz.append(b); }
function ponerFiltro(t) { filtro = t; $$('.filtros button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); if (E) E.filtro(t === 'Todos' ? null : pasa); if (V.planta && t !== 'Todos') ir({}); else { pintarAlzado(); if (!V.planta) ficha(); } }
function pintarAlzado() { $$('#alzado button[data-id]').forEach(b => { const u = U[b.dataset.id]; b.className = [!pasa(u) && 'fuera', V.sel === u.id && 'sel', favs.includes(u.id) && 'g'].filter(Boolean).join(' '); b.setAttribute('aria-pressed', V.sel === u.id); }); $$('#alzado .num').forEach(b => b.classList.toggle('sel', b.dataset.p === String(V.planta))); }
function migas() {
  const c = $('#migas'), u = U[V.sel]; c.textContent = ''; const paso = (t, f) => c.append(f ? el('button', { textContent: t, onclick: f }) : el('span', { textContent: t, 'aria-current': 'location' }));
  if (!V.planta) return; if (origen != null) paso('Volver al recorrido', volver); paso('Edificio', () => ir({})); const solo = V.planta === 'local' || V.planta === 'semi'; if (!solo) paso(tituloPlanta(V.planta), u ? () => ir({ planta: V.planta }) : null);
  if (u) paso(nombre(u), V.esp != null ? () => ir({ sel: u.id, nivel: V.nivel }) : null); if (V.esp != null) paso(tipoDe(u).niveles[V.nivel].espacios[V.esp].nombre.replace(/ \(.*/, ''));
}
function barraEspacios() {
  const c = $('#espacios-barra'), u = U[V.sel]; c.textContent = ''; $('#arriba').hidden = V.esp == null; if (!abierta() || !E) return;
  tipoDe(u).niveles.forEach((n, j) => n.espacios.forEach((e, i) => { const on = j === V.nivel && i === V.esp, b = el('button', { textContent: e.nombre.replace(/ \(.*/, ''), onclick: () => ir({ sel: u.id, nivel: j, esp: i }) }); b.setAttribute('aria-pressed', on); c.append(b); if (on) setTimeout(() => c.scrollTo({ left: b.offsetLeft - c.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }), 0); }));
}

/* ---- controles de la pantalla despejada ---- */
let amplia = lee('amplia', true), relojHud = 0; const hud = $('#hud'), corto = e => e.nombre.replace(/ \(.*/, '');
function mostrarHud() { hud.classList.remove('quieto'); clearTimeout(relojHud); if (V.esp != null) relojHud = setTimeout(() => { if (!hud.contains(document.activeElement) && !document.body.classList.contains('lista')) hud.classList.add('quieto'); }, 3500); }
function pintarHud() {
  const u = U[V.sel], t = tipoDe(u), dentro = V.esp != null; document.body.classList.remove('lista');
  $('#hud-titulo').textContent = nombre(u) + (dentro ? ' · ' + corto(t.niveles[V.nivel].espacios[V.esp]) : ''); $('#hud-lente').hidden = !dentro; $('#hud-lente').setAttribute('aria-pressed', amplia); $('#hud-lente').textContent = amplia ? 'Vista amplia' : 'Vista normal';
  const n = $('#hud-niveles'); n.textContent = ''; if (!dentro && t.niveles.length > 1) t.niveles.forEach((x, i) => { const b = el('button', { textContent: x.nombre, onclick: () => ir({ sel: u.id, nivel: i }) }); b.setAttribute('aria-pressed', i === V.nivel); n.append(b); });
  const l = $('#hud-lista'); l.textContent = ''; t.niveles.forEach((x, j) => { if (t.niveles.length > 1) l.append(el('p', { textContent: x.nombre })); x.espacios.forEach((e, i) => { const b = el('button', { textContent: corto(e), onclick: () => ir({ sel: u.id, nivel: j, esp: i }) }); b.setAttribute('aria-pressed', j === V.nivel && i === V.esp); l.append(b); }); });
  $('#hud-espacios').textContent = dentro ? 'Espacios' : 'Entrar';
}
function pista() { if (lee('pista', false)) return; guarda('pista', true); const p = $('#pista'); p.hidden = false; setTimeout(() => p.hidden = true, 5500); }
const atras = () => { if (origen != null && V.sel && V.esp == null) return volver(); const u = U[V.sel], solo = V.planta === 'local' || V.planta === 'semi'; ir(V.esp != null ? { sel: V.sel, nivel: V.nivel } : u && !solo ? { planta: V.planta } : {}); };
$('#hud-atras').onclick = atras; $('#hud-datos').onclick = () => { document.body.classList.add('datos'); $('#cerrar-datos').focus(); };
$('#hud-espacios').onclick = () => { document.body.classList.toggle('lista'); mostrarHud(); }; $('#hud-lente').onclick = () => { amplia = !amplia; guarda('amplia', amplia); E.amplia(amplia); pintarHud(); mostrarHud(); };
if (E) E.amplia(amplia);

/* ---- ficha ---- */
const wa = t => `https://wa.me/${G.whatsapp}?text=` + encodeURIComponent(t), waUnidad = u => wa(`Hola, vi el ${tipoDe(u).nombre.toLowerCase()} ${u.id === 'local' ? '' : u.id + ' '}de Duo 45 y quiero más información.`);
const tarjeta = u => { const b = el('button', { className: 'tarjeta', onclick: () => ir({ sel: u.id }), onmouseenter: () => senalar(plantaDe(u), u.id), onmouseleave: () => senalar(null) }, el('strong', { textContent: nombre(u) }), el('span', { textContent: `${tipoDe(u).nombre}` }), el('em', { textContent: u.area ? areaDe(u) : 'Área por confirmar' })); return b; };
const espacios = (u, t) => el('ul', { className: 'espacios' }, ...t.niveles[V.nivel].espacios.map((s, i) => { const b = el('button', { onclick: () => ir({ sel: u.id, nivel: V.nivel, esp: i }) }, el('span', { textContent: s.nombre }), el('span', { textContent: s.ancho ? `${s.ancho.toFixed(2).replace('.', ',')} × ${s.largo.toFixed(2).replace('.', ',')} m` : 'Entrar' })); b.setAttribute('aria-pressed', V.esp === i); return el('li', {}, b); }));
function ficha() {
  const f = $('#ficha'); f.textContent = ''; const u = U[V.sel];
  if (u) f.append(el('button', { id: 'cerrar-datos', textContent: 'Cerrar', onclick: () => { document.body.classList.remove('datos'); mostrarHud(); } }));
  if (!V.planta) { const vis = D.unidades.filter(pasa);
    f.append(el('h3', { textContent: filtro === 'Todos' ? '14 apartamentos y un local' : vis.length === 1 ? tipoDe(vis[0]).nombre : `${vis.length} ${(ETIQ[filtro] || filtro).toLowerCase()}`, style: 'font-size:34px' }), el('p', { textContent: 'Toca un piso del edificio para abrirlo.' }), el('p', { className: 'consultar', textContent: CONSULTAR }), el('div', { className: 'tarjetas' }, ...vis.map(tarjeta))); return; }
  if (!u) { f.append(el('h3', { textContent: tituloPlanta(V.planta), style: 'font-size:46px' }), el('p', { textContent: 'Toca un apartamento para verlo en grande.' }), el('div', { className: 'tarjetas' }, ...enPlanta(V.planta).map(tarjeta))); return; }
  const t = tipoDe(u);
  if (u.id === 'semi') { const lista = (k, a) => el('div', {}, el('dt', { textContent: a }), casillas(P[k].cupos));
    f.append(el('div', { className: 'cab' }, el('div', {}, el('h3', { textContent: 'Semisótano', style: 'font-size:46px' }), el('p', { textContent: t.nombre }))), el('p', { textContent: t.resumen }), el('dl', { className: 'cupos' }, lista('carro', `De carro, ${num(P.carro.area)} m²`), lista('moto', `De moto, ${num(P.moto.area)} m²`)), el('p', { className: 'consultar', textContent: CONSULTAR }), espacios(u, t), el('a', { className: 'boton', href: wa('Hola, quiero información de los parqueaderos de Duo 45.'), target: '_blank', rel: 'noopener', textContent: 'Preguntar por WhatsApp' })); return; }
  const fav = favs.includes(u.id), piso = u.id === 'local' ? 'Primer piso' : tituloPlanta(u.piso);
  const b = el('button', { className: 'guardar', textContent: fav ? 'Guardado' : 'Guardar', onclick: () => { favs = fav ? favs.filter(x => x !== u.id) : [...favs, u.id]; guarda('guardados', favs); const y = f.scrollTop; ficha(); f.scrollTop = y; pintarAlzado(); guardados(); } }); b.setAttribute('aria-pressed', fav);
  f.append(el('div', { className: 'cab' }, el('div', {}, el('h3', { textContent: nombre(u) }), el('p', { textContent: `${t.nombre}. ${piso}` })), b));
  f.append(el('p', { className: 'consultar', textContent: CONSULTAR }));
  f.append(el('dl', { className: 'cifras' }, ...[['Área', areaDe(u)], ...(u.id === 'local' ? [['Comensales', '76 aprox.'], ['Terraza', 'Sí']] : [['Alcobas', t.alcobas], ['Baños', t.banos]])].map(([a, c]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: c })))));
  if (t.niveles.length > 1) f.append(el('div', { className: 'niveles', role: 'group', 'aria-label': 'Nivel del dúplex' }, ...t.niveles.map((n, i) => { const q = el('button', { textContent: n.nombre, onclick: () => ir({ sel: u.id, nivel: i }) }); q.setAttribute('aria-pressed', i === V.nivel); return q; })));
  f.append(el('p', { className: 'nota', textContent: 'Toca un espacio para entrar.' }), espacios(u, t), t.porConfirmar ? el('p', { className: 'nota', textContent: `${t.porConfirmar}: por confirmar. El plano y el modelo 3D lo dibujan, pero puede cambiar.` }) : '');
  f.append(el('a', { className: 'boton', href: waUnidad(u), target: '_blank', rel: 'noopener', textContent: 'Preguntar por WhatsApp' }), el('p', { textContent: t.resumen }));
  f.append(el('details', { open: !E }, el('summary', { textContent: 'Plano' }), el('div', { className: 'plano' }, el('img', { src: `img/${t.planos[Math.min(V.nivel, t.planos.length - 1)]}.webp`, alt: `Plano de ${t.nombre} ${nombre(u)}` }))));
  f.append(el('details', {}, el('summary', { textContent: 'Imágenes' }), el('div', { className: 'galeria' }, ...t.fotos.map(x => el('img', { src: `img/${x}.webp`, alt: 'Render de ' + t.nombre, loading: 'lazy' })), el('p', { className: 'nota', textContent: 'Renders ilustrativos. Se entrega en obra gris habitable.' }))));
}
function guardados() {
  const c = $('#lista-guardados'); c.textContent = ''; if (!favs.length) { c.append(el('p', { textContent: 'Aún no has guardado ninguno. Abre un apartamento y toca Guardar para compararlo aquí.' }), el('p', { style: 'margin-top:12px' }, el('a', { className: 'enlace', href: '#elegir', textContent: 'Elegir apartamento' }))); return; }
  const l = favs.map(i => U[i]), tb = el('table', { className: 'tabla' }), h = el('tr'); h.append(...['Unidad', 'Tipo', 'Área', ''].map((x, i) => el('th', { textContent: x, className: i === 1 ? 'op' : '' }))); tb.append(h);
  for (const u of l) tb.append(el('tr', {}, el('td', {}, el('a', { href: '#elegir', textContent: nombre(u), onclick: e => { e.preventDefault(); ir({ sel: u.id }); alExplorador(); } })), el('td', { className: 'op', textContent: tipoDe(u).nombre }), el('td', { textContent: areaDe(u) }), el('td', {}, el('button', { textContent: 'Quitar', onclick: () => { favs = favs.filter(x => x !== u.id); guarda('guardados', favs); guardados(); pintarAlzado(); ficha(); } }))));
  const txt = 'Hola, estos son los que me gustaron de Duo 45:\n' + l.map(u => `- ${tipoDe(u).nombre} ${u.id === 'local' ? '' : u.id}${u.area ? ', ' + num(u.area) + ' m²' : ''}`).join('\n') + '\nQuiero consultar precio y disponibilidad.';
  c.append(tb, el('p', { style: 'margin-top:20px' }, el('a', { className: 'boton', target: '_blank', rel: 'noopener', href: `https://wa.me/${G.whatsapp}?text=` + encodeURIComponent(txt), textContent: 'Enviar mi lista por WhatsApp' })));
}

$$('[data-filtro]').forEach(a => a.addEventListener('click', () => { ir({}); ponerFiltro(a.dataset.filtro); })); $$('[data-ver]').forEach(a => a.addEventListener('click', () => { ponerFiltro('Todos'); ir({ sel: a.dataset.ver }); }));
document.addEventListener('click', e => { if (e.target.closest?.('a[href="#elegir"]')) { e.preventDefault(); alExplorador(); } }); // sin pasar por todos los pisos

/* ---- tocar, girar y acercar ---- */
if (E) {
  const c = lienzo, mueve = (da, de = 0, zo = 1) => { const t = tomaBase(), b = { ...t, ...libre }; libre = { az: b.az + da, el: Math.max(2, Math.min(86, b.el + de)), alto: Math.max(t.alto * .35, Math.min(t.alto * 1.5, b.alto * zo)), ancho: Math.max(t.ancho * .35, Math.min(t.ancho * 1.5, b.ancho * zo)) }; apuntar({ ...t, ...libre }); };
  const gira = s => V.esp != null ? E.mirar(s * .7, 0) : mueve(-s * 30), acerca = f => V.esp != null ? E.lente(f) : mueve(0, 0, f);
  $('#girar-i').onclick = () => gira(-1); $('#girar-d').onclick = () => gira(1); $('#acercar').onclick = () => acerca(.8); $('#alejar').onclick = () => acerca(1.25); $('#arriba').onclick = () => ir({ sel: V.sel, nivel: V.nivel });
  let ini = null, toque = [0, 0], movio = 0, dedos = new Map(), abre = 0, ultimo = null; const activo = () => !!actual;
  const toca = e => { const id = E.tocar(e.clientX, e.clientY); return id && { id, p: plantaDe(U[id]) }; };
  const separacion = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  /* Doble toque: dentro de un espacio camina; con el apartamento abierto entra al espacio más cercano */
  function dobleToque(x, y) {
    if (V.esp == null) { const i = E.cercano(x, y); if (i >= 0) ir({ sel: V.sel, nivel: V.nivel, esp: i }); return; }
    const r = E.caminar(x, y, tipoDe(U[V.sel])); if (!r) return; if (r.entrar != null) ir({ sel: V.sel, nivel: r.nivel, esp: r.entrar }); else if (r.esp !== V.esp) { V.esp = r.esp; pintarHud(); migas(); barraEspacios(); }
  }
  c.addEventListener('pointerdown', e => { if (!activo()) return; if (e.isPrimary) dedos.clear(); /* un dedo que quedó a medias no bloquea los toques */ dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { abre = separacion(); movio = 99; } if (dedos.size === 1) { ini = [e.clientX, e.clientY]; toque = [...ini]; movio = 0; } c.setPointerCapture(e.pointerId); });
  c.addEventListener('pointermove', e => {
    if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2) { if (actual === 'explorar') { const s = separacion(); if (abre > 0 && s > 0) acerca(abre / s); abre = s; } return; }
    if (ini) { const dx = e.clientX - ini[0], dy = e.clientY - ini[1]; movio = Math.max(movio, Math.hypot(e.clientX - toque[0], e.clientY - toque[1])); ini = [e.clientX, e.clientY]; if (actual !== 'explorar') return; const vertical = e.pointerType === 'mouse' || despejada(); if (V.esp != null) E.mirar(-dx * .0048, vertical ? dy * .0036 : 0); else mueve(-dx * .35, vertical ? dy * .25 : 0); return; }
    if (e.pointerType === 'mouse' && activo()) { const h = toca(e); senalar(h ? h.p : null, h && (enParada() || actual === 'explorar' && V.planta) ? h.id : null); c.style.cursor = h ? 'pointer' : actual === 'explorar' ? 'grab' : ''; } });
  const suelta = e => { dedos.delete(e.pointerId); const resto = [...dedos.values()][0]; ini = resto ? [...resto] : null; };
  c.addEventListener('pointerup', e => {
    if (ini && movio < (e.pointerType === 'mouse' ? 6 : 12) && dedos.size === 1) {
      if (V.sel && actual === 'explorar') { const t = e.timeStamp; if (ultimo && t - ultimo.t < 340 && Math.hypot(e.clientX - ultimo.x, e.clientY - ultimo.y) < 40) { ultimo = null; dobleToque(e.clientX, e.clientY); } else ultimo = { t, x: e.clientX, y: e.clientY }; document.body.classList.remove('lista', 'datos'); setTimeout(() => despejada() && mostrarHud(), 360); }
      else { const h = toca(e); if (h) { senalado = null; if (enParada()) elegirAqui(h.id); else if (actual === 'explorar' && V.planta) ir({ sel: h.id }); else { ir({ planta: h.p }); alExplorador(); } } } }
    suelta(e); });
  c.addEventListener('pointercancel', suelta); c.addEventListener('pointerleave', () => { if (!ini) senalar(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && actual === 'explorar' && V.planta) atras(); });
  const TOTAL = 3.6e6, barra = $('#carga-barra'); alDesplazar(); E.saltar();
  E.cargar(D, TODAS, n => barra.style.width = Math.min(96, n / TOTAL * 100) + '%').then(() => { $('#cargando').hidden = true; alDesplazar(); E.saltar(); if (actual === 'explorar') escena(); }).catch(e => { console.error(e); $('#carga-texto').textContent = location.protocol === 'file:' ? 'Para ver el 3D abre la demo con iniciar.sh' : 'No se pudo cargar el modelo. Recarga la página.'; });
}
ponerFiltro('Todos'); ir({}); guardados(); alDesplazar(); window.__duo = { ir, V, E };
})();
