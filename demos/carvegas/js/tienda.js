/* Tienda de repuestos: catálogo, carrito y pedido por WhatsApp. Los precios los pone el taller en el panel (Tienda). */
const CATEGORIAS_TIENDA = ['Llantas', 'Rines', 'Frenos', 'Suspensión', 'Baterías', 'Lubricación', 'Motor'];
const CATALOGO = [
  ...[['175/70', 13, 'ciudad'], ['185/60', 14, 'ciudad'], ['195/65', 15, 'ciudad'], ['205/55', 16, 'deportivo'], ['225/45', 17, 'deportivo'], ['235/60', 18, 'mixto']].map(([m, r, l]) => ({ id: `llanta-${m.replace('/', '-')}-${r}`, cat: 'Llantas', n: `Llanta ${m} R${r}`, d: `Labrado ${LABRADOS.find(x => x[0] === l)[1].toLowerCase()}`, f: ['rueda', { medida: m, rin: r, dibujo: l, aro: false }] })),
  ...RINES.map(([k, n], i) => ({ id: 'rin-' + k, cat: 'Rines', n: 'Rin ' + n.toLowerCase(), d: 'De 14 a 18 pulgadas, según el carro', f: ['rueda', { medida: '205/55', rin: 16, diseno: k, goma: false, color: [0xb9bfc7, 0x3a3f47, 0xd8dce0, 0x9a7b4a, 0x5a616a][i] }] })),
  { id: 'pastillas-del', cat: 'Frenos', n: 'Pastillas delanteras', d: 'Juego para las dos ruedas del eje', f: ['pastillas'] },
  { id: 'disco', cat: 'Frenos', n: 'Disco de freno', d: 'Se recomienda cambiar por pares', f: ['disco'] },
  { id: 'mordaza', cat: 'Frenos', n: 'Mordaza', d: 'Izquierda o derecha', f: ['mordaza'] },
  { id: 'amortiguador', cat: 'Suspensión', n: 'Amortiguador', d: 'Delantero o trasero, se cambia por pares', f: ['amortiguador'] },
  { id: 'espiral', cat: 'Suspensión', n: 'Espiral', d: 'Según eje y modelo', f: ['espiral'] },
  { id: 'copela', cat: 'Suspensión', n: 'Copela', d: 'Soporte superior del amortiguador', f: ['copela'] },
  { id: 'tijera', cat: 'Suspensión', n: 'Tijera', d: 'Con bujes', f: ['tijera'] },
  { id: 'terminal', cat: 'Suspensión', n: 'Terminal de dirección', d: 'Requiere alineación al cambiarlo', f: ['terminal'] },
  { id: 'bateria-compacto', cat: 'Baterías', n: 'Batería carro compacto', d: 'Se confirma tamaño y posición de bornes', f: ['bateria'] },
  { id: 'bateria-camioneta', cat: 'Baterías', n: 'Batería camioneta', d: 'Mayor capacidad de arranque', f: ['bateria'], k: 1.2 },
  { id: 'aceite-sintetico', cat: 'Lubricación', n: 'Aceite 5W-30 sintético', d: 'Confirma el grado en tu manual', f: ['aceite', 0xffc400] },
  { id: 'aceite-mineral', cat: 'Lubricación', n: 'Aceite 20W-50 mineral', d: 'Para motores que lo especifican', f: ['aceite', 0xd64a3a] },
  { id: 'aceite-semi', cat: 'Lubricación', n: 'Aceite 10W-30 semisintético', d: 'Confirma el grado en tu manual', f: ['aceite', 0x3a82f0] },
  { id: 'aceite-caja', cat: 'Lubricación', n: 'Aceite de transmisión', d: 'Para caja manual o automática, según especificación', f: ['aceite', 0x2f9e5b] },
  { id: 'filtro-aceite', cat: 'Lubricación', n: 'Filtro de aceite', d: 'Se cambia con cada aceite', f: ['filtro'] },
  { id: 'filtro-aire', cat: 'Motor', n: 'Filtro de aire', d: 'Según motor y modelo', f: ['filtroAire'] },
  { id: 'bujias', cat: 'Motor', n: 'Juego de bujías', d: 'Cuatro unidades', f: ['bujias'] }
];
const Productos = {
  /* catálogo base + precios, existencias y productos propios guardados por el taller */
  lista(todos) { const g = Almacen.datos.productos || {}, ids = new Set(CATALOGO.map(p => p.id)); return [...CATALOGO.map(p => ({ ...p, precio: 0, existencias: '', ...(g[p.id] || {}) })), ...Object.values(g).filter(p => !ids.has(p.id))].filter(p => todos || !p.oculto); },
  porNombre(n) { return this.lista(true).find(p => p.n.toLowerCase() === String(n).trim().toLowerCase()); }
};
/* Tres tiendas, cada una en su página */
const TIENDAS = {
  'tienda-llantas': { n: 'Llantas y rines', h: 'La llanta correcta para tu carro', t: 'Mira la medida en el costado de la tuya y encuéntrala aquí. Si dudas, la buscamos por marca y modelo.', cats: ['Llantas', 'Rines'], foto: 'llanta-235-60-18', extra: ['llantas', 'Armar mi rin en 3D'] },
  'tienda-lubricantes': { n: 'Lubricantes', h: 'El grado que pide tu motor', t: 'Aceites y filtros. Te confirmamos grado, cantidad y próximo cambio según el manual.', cats: ['Lubricación'], foto: 'aceite-sintetico', extra: ['lubricacion', 'Ver cómo se cambia'] },
  'tienda-repuestos': { n: 'Repuestos', h: 'La pieza exacta, no la parecida', t: 'Frenos, suspensión, baterías y motor. Confirmamos compatibilidad antes de despachar.', cats: ['Frenos', 'Suspensión', 'Baterías', 'Motor'], foto: 'amortiguador', extra: ['suspension', 'Ver las piezas en el carro'] }
};
const Tienda = (() => {
  const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), plata = n => '$' + Math.round(n).toLocaleString('es-CO');
  let pag = 'tienda-llantas', cat = 'Todo', buscar = '', carro = {}; const fotos = {}; try { carro = JSON.parse(localStorage.getItem('carvegas-pedido') || '{}') || {}; } catch (e) {}
  const guardar = () => { try { localStorage.setItem('carvegas-pedido', JSON.stringify(carro)); } catch (e) {} };
  function pieza(f, k = 1) { const { T, P } = Local; let o; const [n, a] = f; if (n === 'pastillas') { o = new T.Group(); for (const [x, z, r] of [[0, 0, 0], [.06, -.05, .25]]) { const q = P.pastilla(.011); q.scale.z = -1; q.position.set(x, -x * .4, z); q.rotation.z = r; o.add(q); } } else if (n === 'bujias') { o = new T.Group(); for (let i = 0; i < 4; i++) { const b = P.bujia(); b.position.x = i * .04; b.rotation.z = -.12; o.add(b); } } else o = P[n](a); if (n === 'tijera') { o.rotation.x = .9; } if (n === 'terminal') o.rotation.y = 1.2; o.scale.multiplyScalar(k); return o; }
  function retratar() { if (!window.Local) return; const faltan = Productos.lista().filter(p => p.f && !fotos[p.id]); if (!faltan.length) return colocar(); const lote = faltan.slice(0, 3); for (const p of lote) { try { fotos[p.id] = Local.foto(pieza(p.f, p.k), 420, p.cat === 'Llantas' ? -.75 : p.cat === 'Rines' ? -.35 : -.5); } catch (e) { fotos[p.id] = document.createElement('canvas'); } } Local.repintar(); colocar(); setTimeout(retratar, 60); }
  const grandes = {}; function portada() { const d = $('t-foto'); if (!window.Local || !d.dataset.p) return; const k = d.dataset.p; if (!grandes[k]) { const p = CATALOGO.find(q => q.id === k); grandes[k] = Local.foto(pieza(p.f, p.k), 900, -.7); Local.repintar(); } if (d.firstChild !== grandes[k]) d.replaceChildren(grandes[k]); }
  const vitrinas = () => document.querySelectorAll('[data-vitrina]').forEach(d => { if (d.firstChild || !window.Local) return; const p = CATALOGO.find(q => q.id === d.dataset.vitrina); d.append(Local.foto(pieza(p.f, p.k), 640, -.6)); Local.repintar(); });
  const colocar = () => document.querySelectorAll('#productos [data-foto]').forEach(d => { const f = fotos[d.dataset.foto]; if (f && !d.firstChild) d.append(f); });
  function pintar() {
    if (!$('productos')) return; const l = Productos.lista(), b = buscar.toLowerCase(), P = TIENDAS[pag], v = l.filter(p => P.cats.includes(p.cat) && (cat === 'Todo' || p.cat === cat) && (!b || (p.n + ' ' + p.d + ' ' + p.cat).toLowerCase().includes(b)));
    $('t-cats').hidden = P.cats.length < 2; $('t-cats').innerHTML = ['Todo', ...P.cats].map(c => `<button type="button" data-c="${c}" aria-pressed="${c === cat}">${c}</button>`).join('');
    $('productos').innerHTML = v.map(p => `<article class="prod"><div class="pfoto" data-foto="${esc(p.id)}" aria-hidden="true"></div><h3>${esc(p.n)}</h3><p>${esc(p.d)}</p><b class="precio">${+p.precio ? plata(p.precio) : 'Precio por WhatsApp'}</b>${p.existencias !== '' && p.existencias !== undefined && +p.existencias <= 0 ? '<span class="nota">Agotado: se pide por encargo</span>' : ''}<button type="button" class="btn chico" data-mas="${esc(p.id)}" aria-label="Agregar ${esc(p.n)} al pedido">${carro[p.id] ? 'En el pedido: ' + carro[p.id].c : 'Agregar'}</button></article>`).join('') || '<p>No hay productos con ese nombre. Escríbenos y lo buscamos.</p>';
    colocar(); pedido();
  }
  const actual = i => { const p = Productos.lista(true).find(q => q.id === i.id); return { ...i, precio: +(p ? p.precio : 0) || 0 }; };
  function pedido() {
    const l = Object.values(carro).map(actual), n = l.reduce((s, i) => s + i.c, 0), t = l.reduce((s, i) => s + i.c * i.precio, 0), falta = l.some(i => !i.precio), ve = $('p-carro').value.trim();
    $('p-lista').innerHTML = l.map(i => `<li><div><b>${esc(i.n)}</b>${i.d ? `<br><span class="nota">${esc(i.d)}</span>` : ''}</div><div class="cant"><button type="button" data-men="${esc(i.id)}" aria-label="Quitar una unidad de ${esc(i.n)}">−</button><b>${i.c}</b><button type="button" data-mas="${esc(i.id)}" aria-label="Agregar otra unidad de ${esc(i.n)}">+</button></div></li>`).join('') || '<li>Agrega repuestos y arma aquí tu pedido.</li>';
    $('p-total').textContent = !n ? '' : falta ? (t ? `Parcial ${plata(t)}. Los demás precios se confirman por WhatsApp.` : 'Los precios se confirman por WhatsApp.') : `Total ${plata(t)}`; $('p-n').textContent = n ? `(${n})` : ''; $('p-ir').hidden = !n; $('p-ir').textContent = `Ver pedido (${n})`;
    const b = $('p-enviar'); b.hidden = !n; b.href = `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(['Hola CarVegas, quiero cotizar estos repuestos:', ...l.map(i => `- ${i.c} x ${i.n}${i.d ? ' (' + i.d + ')' : ''}${i.precio ? ': ' + plata(i.c * i.precio) : ''}`), !falta && t ? 'Total: ' + plata(t) : '', ve ? 'Para: ' + ve : ''].filter(Boolean).join('\n'))}`;
  }
  function sumar(p, c = 1) { const i = carro[p.id] ||= { id: p.id, n: p.n, d: p.propio || '', c: 0 }; i.c += c; if (i.c <= 0) delete carro[p.id]; guardar(); }
  return {
    pintar, paginas: Object.keys(TIENDAS), paginaDe: c => Object.keys(TIENDAS).find(k => TIENDAS[k].cats.includes(c)) || 'tienda-repuestos', filtrar(c) { cat = TIENDAS[pag].cats.includes(c) && TIENDAS[pag].cats.length > 1 ? c : 'Todo'; buscar = ''; $('t-buscar').value = ''; pintar(); },
    abrir(k) { if (k !== pag) { cat = 'Todo'; buscar = ''; $('t-buscar').value = ''; } pag = k; const P = TIENDAS[k]; $('t-nav').innerHTML = Object.entries(TIENDAS).map(([i, q]) => `<a href="#${i}"${i === k ? ' aria-current="page"' : ''}>${q.n}</a>`).join(''); $('t-h').textContent = P.h; $('t-t').textContent = P.t; $('t-3d').textContent = P.extra[1]; $('t-3d').dataset.z = P.extra[0]; $('t-foto').dataset.p = P.foto; retratar(); portada(); pintar(); },
    agregarMedida(t, r) { const m = `${r.medida} R${r.rin}`, dis = RINES.find(x => x[0] === r.diseno)[1].toLowerCase(), base = t === 'llanta' && CATALOGO.find(p => p.n === 'Llanta ' + m && p.f[1].dibujo === r.dibujo); const lab = LABRADOS.find(x => x[0] === r.dibujo)[1].toLowerCase(); sumar(base || (t === 'llanta' ? { id: `m-${m}-${r.dibujo}`, n: 'Llanta ' + m, propio: 'labrado ' + lab } : { id: `r-${r.rin}-${r.diseno}-${r.color}`, n: `Rin ${r.rin}" ${dis}`, propio: 'color ' + ({ '#b9bfc7': 'plata', '#2c3036': 'grafito', '#0f1114': 'negro', '#9a7b4a': 'bronce', '#f2f4f6': 'blanco' })[r.color] })); pintar(); const b = document.querySelector(`#modulo [data-a=${t === 'llanta' ? 'llanta' : 'aro'}]`); if (b) { const o = b.textContent; b.textContent = 'Agregado'; setTimeout(() => { if (b.isConnected) b.textContent = o; }, 1400); } },
    iniciar() {
      $('tienda').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.z) { location.hash = 'inicio'; setTimeout(() => window.irAZona && window.irAZona(b.dataset.z), 60); return; } if (b.dataset.c) { cat = b.dataset.c; return pintar(); } const id = b.dataset.mas || b.dataset.men; if (!id) return; const p = Productos.lista(true).find(q => q.id === id) || carro[id]; if (p) sumar(p, b.dataset.men ? -1 : 1); const x = scrollY; pintar(); scrollTo(0, x); document.querySelector(`#tienda [data-${b.dataset.mas ? 'mas' : 'men'}="${CSS.escape(id)}"]`)?.focus({ preventScroll: true }); });
      $('t-buscar').addEventListener('input', e => { buscar = e.target.value; pintar(); }); $('p-carro').addEventListener('input', pedido); $('tienda').addEventListener('submit', e => e.preventDefault());
      Almacen.oyentes.push(pintar); pintar();
      const ver = new IntersectionObserver(x => { if (x.some(q => q.isIntersecting)) { ver.disconnect(); vitrinas(); document.addEventListener('local-listo', vitrinas); } }, { rootMargin: '900px' }); ver.observe($('tiendas')); document.addEventListener('local-listo', () => { if (!$('tienda').hidden) { portada(); retratar(); } }); Almacen.oyentes.push(() => Object.keys(fotos).length && retratar());
    }
  };
})();
