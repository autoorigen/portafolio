// MÓDULOS INTERACTIVOS: ejemplos de lo que se le puede agregar a una página o aplicación. Todos los datos son inventados.
window.Modulos = (() => {
  const {P, cop, esc} = Motor, $ = i => document.getElementById(i), caja = $('mod-p'), tabs = $('mod-t');
  const corto = n => Math.abs(n) >= 1e6 ? '$' + (n / 1e6).toLocaleString('es-CO', {maximumFractionDigits:1}) + ' M' : '$' + Math.round(n / 1000) + ' mil';
  const E = { // estado que se conserva al cambiar de módulo
    ped:[['1048','Laura M.','Vela en vaso',45000,'Nuevo'],['1047','Andrés P.','Tazón aromático',60000,'Preparando'],['1046','Camila R.','Bol decorado',100000,'Enviado'],['1045','Julián T.','Kit de figuras',50000,'Entregado'],['1044','Sara G.','Vela en vaso',30000,'Nuevo']], q:'', num:1048,
    met:'ventas', per:'mes',
    mov:[['Ventas','Tienda en línea',2850000],['Insumos','Cera y aromas',-640000],['Envíos','Mensajería',-210000],['Publicidad','Redes',-180000]], meta:5000000, aho:500000,
    sep:0, col:'#1240e0', giro:0, sel:null, paso:0, dia:0, hora:null };
  const SER = {mes:{x:['Jul','Ago','Sep','Oct','Nov','Dic'], ventas:[3.1,3.6,3.4,4.2,5.1,6.8], gastos:[2.2,2.4,2.5,2.7,3.0,3.6]}, semana:{x:['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'], ventas:[.18,.21,.19,.26,.38,.44,.29], gastos:[.12,.1,.14,.12,.16,.2,.09]}};
  const M = {
    admin:{n:'Panel administrativo', d:'Para manejar pedidos, clientes o citas sin tocar el código. Cambia un estado o busca un nombre.', x:'admin', como:'ABC en casa', v() {
      const E1 = ['Nuevo','Preparando','Enviado','Entregado'], l = E.ped.filter(p => p.join(' ').toLowerCase().includes(E.q.toLowerCase()));
      return `<div class="k3"><div><b>${E.ped.filter(p => p[4] !== 'Entregado').length}</b>por entregar</div><div><b>${E.ped.length}</b>pedidos</div><div><b>${cop(E.ped.reduce((a, p) => a + p[3], 0))}</b>vendidos</div></div>
      <div class="fl" style="margin-bottom:10px"><input id="m-q" placeholder="Buscar cliente o producto" aria-label="Buscar" value="${esc(E.q)}" style="flex:1"><button class="b p" data-a="ped">Simular pedido</button></div>
      <table class="tb"><thead><tr><th class="o">Pedido</th><th>Cliente</th><th class="o">Producto</th><th class="n">Valor</th><th>Estado</th></tr></thead><tbody>${l.map(p => `<tr><td class="o">${p[0]}</td><td>${esc(p[1])}</td><td class="o">${esc(p[2])}</td><td class="n">${cop(p[3])}</td><td><select data-p="${p[0]}" aria-label="Estado del pedido ${p[0]}">${E1.map(s => `<option ${s === p[4] ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('') || '<tr><td colspan="5">Nada coincide con esa búsqueda</td></tr>'}</tbody></table>`; }},
    graficos:{n:'Gráficos', d:'Los números de la base de datos, listos para decidir. Pasa el cursor o toca una columna.', x:'graficos', como:'Finanzas y Panel Madre', v() {
      return `<div class="fl" style="margin-bottom:14px">${[['mes','Por mes'],['semana','Esta semana']].map(([k, t]) => `<button class="b" data-per="${k}" aria-pressed="${E.per === k}">${t}</button>`).join('')}</div><div class="ley"><span><i style="background:var(--a)"></i>Ventas</span><span><i style="background:var(--b)"></i>Gastos</span></div><div class="gw" id="g-w"><svg id="g-s" role="img" aria-label="Ventas y gastos"></svg><div class="tip" id="g-t"></div></div><details style="margin-top:12px"><summary>Ver los datos en tabla</summary><table class="tb"><tr><th></th><th class="n">Ventas</th><th class="n">Gastos</th></tr>${SER[E.per].x.map((x, i) => `<tr><td>${x}</td><td class="n">${corto(SER[E.per].ventas[i] * 1e6)}</td><td class="n">${corto(SER[E.per].gastos[i] * 1e6)}</td></tr>`).join('')}</table></details>`; }, d2:grafica},
    finanzas:{n:'Finanzas', d:'Ingresos, gastos y metas del negocio. Agrega un movimiento y mira cómo cambia todo.', x:'finanzas', como:'Finanzas', v() {
      const i = E.mov.filter(m => m[2] > 0).reduce((a, m) => a + m[2], 0), g = -E.mov.filter(m => m[2] < 0).reduce((a, m) => a + m[2], 0), cat = {}; E.mov.forEach(m => m[2] < 0 && (cat[m[0]] = (cat[m[0]] || 0) - m[2])); const mx = Math.max(1, ...Object.values(cat)), mes = Math.ceil(E.meta / E.aho);
      return `<div class="k3"><div><b>${cop(i)}</b>ingresos</div><div><b>${cop(g)}</b>gastos</div><div><b>${i - g < 0 ? '−' : ''}${cop(Math.abs(i - g))}</b>queda</div></div>
      <form class="fl" id="m-f" style="margin-bottom:16px"><select id="m-c" aria-label="Categoría">${['Ventas','Insumos','Envíos','Publicidad','Arriendo'].map(c => `<option>${c}</option>`).join('')}</select><input id="m-v" type="number" min="1000" step="1000" inputmode="numeric" placeholder="Valor" aria-label="Valor" required style="flex:1;min-width:110px"><button class="b p">Agregar</button></form>
      <h3 style="font-size:17px">En qué se va</h3>${Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([c, v]) => `<div class="lb"><span>${esc(c)}</span><div class="pi"><i class="x" style="width:${v / mx * 100}%"></i></div><b>${cop(v)}</b></div>`).join('')}
      <h3 style="font-size:17px;margin-top:18px">Meta: ahorrar ${cop(E.meta)}</h3><label for="m-r">Guardando <b id="m-a">${cop(E.aho)}</b> al mes la cumples en <b id="m-m">${mes}</b> meses</label><input type="range" id="m-r" min="100000" max="1500000" step="50000" value="${E.aho}">`; }},
    interactiva:{n:'Imagen interactiva', d:'El producto se separa, cambia de color y explica cada parte. Mueve el control o toca una pieza.', x:'interactiva', como:'Tienda de tenis y TEC Store', v() {
      return `<div class="zap" id="z">${tenis()}</div><p id="z-t" style="min-height:26px;margin:10px 0" aria-live="polite"></p><label for="z-r">Separar las piezas</label><input type="range" id="z-r" min="0" max="100" value="${E.sep}"><div class="fl" style="margin-top:10px">${[['#1240e0','Azul'],['#d9730d','Naranja'],['#0d7a3e','Verde'],['#16181f','Negro'],['#b81f6b','Rosado']].map(([c, n]) => `<button class="sw" style="background:${c}" data-c="${c}" aria-label="${n}" aria-pressed="${E.col === c}"></button>`).join('')}</div>`; }, d2:mueve},
    animaciones:{n:'Animaciones', d:'El movimiento ayuda a entender qué está pasando, por ejemplo con un pedido en camino.', x:'animacion', como:'Tienda de tenis e invitación de XV', v() {
      const T = [['Recibido','Tu pedido llegó a la tienda'],['Empacado','Lo estamos alistando con cuidado'],['En camino','El mensajero va hacia tu casa'],['Entregado','¡Listo! Ya está en tus manos']], X = [70, 250, 430, 610];
      return `<div class="ruta"><svg viewBox="0 0 680 250" role="img" aria-label="Recorrido del pedido"><path d="M70 170H610" stroke="var(--line)" stroke-width="10" stroke-linecap="round"/><path d="M70 170H610" stroke="var(--a)" stroke-width="10" stroke-linecap="round" pathLength="3" stroke-dasharray="${E.paso} 4" style="transition:stroke-dasharray 1s cubic-bezier(.4,0,.2,1)" id="an"/>
      ${X.map((x, i) => `<circle cx="${x}" cy="170" r="13" fill="${i <= E.paso ? 'var(--a)' : 'var(--bg)'}" stroke="var(--a)" stroke-width="4" style="transition:fill .4s ${i === E.paso ? .8 : 0}s"/>`).join('')}
      <path d="M582 100l28-24 28 24v44h-56z" fill="var(--b)"/><rect x="602" y="116" width="17" height="28" fill="var(--bg)"/><path d="M42 96h56v48H42z" fill="var(--a)"/><path d="M36 96l8-18h52l8 18z" fill="var(--ink)"/>
      <g id="paq" style="transform:translate(${X[E.paso]}px,${E.paso === 3 ? 196 : 40}px)"><path d="M-22 8L0-3 22 8 0 19z" fill="#e2ae73"/><path d="M-22 8L0 19V44L-22 33z" fill="#c98a4b"/><path d="M22 8L0 19V44L22 33z" fill="#8e5a29"/></g></svg></div>
      <ol class="et">${T.map(([a], i) => `<li class="${i <= E.paso ? 'y' : ''}">${a}</li>`).join('')}</ol><p style="margin:0 0 14px" aria-live="polite">${T[E.paso][1]}</p><button class="b p" data-a="paso">${E.paso === 3 ? 'Empezar de nuevo' : 'Avanzar el pedido'}</button>`; }},
    reservas:{n:'Reservas', d:'El cliente elige día y hora, y tú recibes la cita organizada. Las horas tachadas ya están ocupadas.', x:'reservas', como:'Plataforma Autoorigen', v() {
      const h = ['8:00','9:00','10:00','11:00','14:00','15:00','16:00','17:00'], dias = [...Array(5)].map((_, i) => { const f = new Date(); f.setDate(f.getDate() + i + 1); return f.toLocaleDateString('es-CO', {weekday:'short', day:'numeric', month:'short'}); });
      return `<div class="fl">${dias.map((d, i) => `<button class="b" data-d="${i}" aria-pressed="${E.dia === i}">${d}</button>`).join('')}</div><div class="hs">${h.map((x, i) => `<button class="b" data-h="${x}" aria-pressed="${E.hora === x}" ${(i * 3 + E.dia * 2) % 5 === 0 ? 'disabled' : ''}>${x}</button>`).join('')}</div><p aria-live="polite" style="min-height:26px">${E.hora ? `Cita de ejemplo: <b>${dias[E.dia]} a las ${E.hora}</b>. El siguiente paso sería confirmarla por WhatsApp.` : 'Elige una hora disponible.'}</p>`; }}
  };
  let act = 'admin', obs = null;

  function grafica() {
    const w = $('g-w'), s = $('g-s'), t = $('g-t');
    const pinta = () => {
      const W = w.clientWidth, H = 270, D = SER[E.per], l = 50, b = 28, mx = Math.max(...D.ventas), paso = mx > 1 ? 2 : .1, top = Math.ceil(mx / paso) * paso, y = v => 12 + (H - b - 12) * (1 - v / top), g = (W - l) / D.x.length, an = Math.min(24, (g - 10) / 2);
      const col = (x, v, c) => { const Y = y(v), h = H - b - Y; return `<path d="M${x} ${H - b}V${Y + 4}q0-4 4-4h${an - 8}q4 0 4 4V${H - b}z" fill="var(--${c})"/>`; };
      let o = ''; for (let i = 0; i * paso <= top + 1e-9; i++) { const v = i * paso; o += `<line x1="${l}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v ? corto(v * 1e6) : '0'}</text>`; }
      D.x.forEach((x, i) => { const cx = l + g * (i + .5); o += `<g data-i="${i}">${col(cx - an - 1, D.ventas[i], 'a')}${col(cx + 1, D.gastos[i], 'b')}<text x="${cx}" y="${H - 8}" text-anchor="middle">${x}</text><rect x="${cx - g / 2}" y="0" width="${g}" height="${H}" fill="transparent"/></g>`; });
      s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.innerHTML = o;
      s.onpointermove = s.onpointerdown = e => { const G = e.target.closest('g[data-i]'); if (!G) return; const i = +G.dataset.i; t.innerHTML = `<b>${D.x[i]}</b><br>Ventas ${corto(D.ventas[i] * 1e6)}<br>Gastos ${corto(D.gastos[i] * 1e6)}`; t.style.left = Math.min(W - 70, Math.max(70, l + g * (i + .5))) + 'px'; t.style.top = Math.max(74, y(D.ventas[i]) - 8) + 'px'; t.style.opacity = 1; };
      s.onpointerleave = () => t.style.opacity = 0;
    };
    obs = new ResizeObserver(pinta); obs.observe(w);
  }
  // Tenis propio dibujado por capas: [id, nombre, explicación, desplazamiento, dibujo]
  const PZ = [
    ['piso','Piso','Caucho con relieve para no resbalar',[0,120],'<path d="M118 306C200 318 470 318 556 300C564 298 566 312 556 318C470 334 200 334 124 322C112 320 110 306 118 306Z" fill="#2b2e38"/>'],
    ['entre','Entresuela','Espuma que amortigua la pisada',[0,62],'<path d="M112 274C200 288 470 288 560 262C572 260 574 294 558 300C470 318 200 318 118 306C104 304 102 274 112 274Z" fill="#f4f5f9" stroke="#c9cede" stroke-width="2"/><path d="M124 290C220 302 460 302 556 280" fill="none" stroke="#c9cede" stroke-width="3"/>'],
    ['corte','Corte','El cuerpo del tenis, en el color que elijas',[0,0],'<path d="M116 274C108 220 122 170 132 128C150 118 176 126 190 146C214 170 250 168 284 146L388 206C430 226 520 220 552 250C560 258 562 262 560 264C470 288 200 288 116 274Z" fill="var(--z)"/><path d="M116 274C110 238 118 196 126 160C150 190 176 226 178 281C152 279 130 276 116 274Z" fill="#000" opacity=".2"/>'],
    ['franja','Franja','Refuerzo lateral que da forma',[-70,14],'<path d="M196 262C262 262 330 238 372 197L392 208C356 256 280 284 200 284Z" fill="#fff"/>'],
    ['punta','Puntera','Protege los dedos de los golpes',[95,26],'<path d="M446 221C500 224 540 236 556 256C558 262 558 264 554 266C518 275 478 280 436 283C424 260 428 236 446 221Z" fill="#fff" opacity=".92"/>'],
    ['lengua','Lengüeta','Acolcha el empeine',[34,-66],'<path d="M262 152C262 116 282 94 306 92C326 92 330 108 326 126L322 170L296 160Z" fill="#fff" stroke="#c9cede" stroke-width="2"/>'],
    ['cord','Cordones','Se cambian en un minuto',[66,-118],'<g stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M288 158L318 142"/><path d="M310 172L342 156"/><path d="M334 186L366 170"/><path d="M358 200L390 184"/></g><g stroke="#8c93ab" stroke-width="2"><path d="M288 164L318 148"/><path d="M310 178L342 162"/><path d="M334 192L366 176"/><path d="M358 206L390 190"/></g>']];
  function tenis() { return `<svg viewBox="0 -40 680 500" style="--z:${E.col}" role="img" aria-label="Tenis de ejemplo separado por piezas"><ellipse cx="340" cy="448" rx="230" ry="9" fill="#000" opacity=".14"/><g id="z-g">${PZ.map(([id, n, , , d]) => `<g class="c pt" data-z="${id}" tabindex="0" role="button" aria-label="${n}">${d}</g>`).join('')}</g></svg>`; }
  function mueve() {
    const pon = () => { const k = E.sep / 100; caja.querySelectorAll('[data-z]').forEach(g => { const p = PZ.find(p => p[0] === g.dataset.z); g.style.transform = `translate(${p[3][0] * k}px,${p[3][1] * k}px)`; g.style.opacity = E.sel && E.sel !== p[0] ? .45 : 1; }); $('z-g').style.transform = `skewY(${E.giro * .35}deg) scaleX(${1 - Math.abs(E.giro) / 90})`; $('z-g').style.transformOrigin = '340px 220px'; const p = PZ.find(p => p[0] === E.sel); $('z-t').innerHTML = p ? `<b>${p[1]}:</b> ${p[2]}` : 'Toca una pieza para saber qué hace. Arrastra para inclinar el tenis.'; };
    $('z-r').oninput = e => { E.sep = +e.target.value; pon(); };
    const z = $('z'); let x0 = null, g0 = 0, mov = false;
    z.onpointerdown = e => { x0 = e.clientX; g0 = E.giro; mov = false; };
    z.onpointermove = e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 5) { mov = true; E.giro = Math.max(-25, Math.min(25, g0 + d / 6)); pon(); } };
    z.onpointerup = z.onpointerleave = z.onpointercancel = () => x0 = null;
    const elige = e => { const g = e.target.closest('[data-z]'); E.sel = g && E.sel !== g.dataset.z ? g.dataset.z : null; if (E.sel && E.sep < 40) { E.sep = 100; $('z-r').value = 100; } pon(); };
    z.onclick = e => { if (!mov) elige(e); }; z.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elige(e); } };
    pon();
  }
  function pinta() {
    const m = M[act], x = P.extras.find(e => e.id === m.x); obs?.disconnect();
    caja.innerHTML = `<header><div><h3>${m.n}</h3><p>${m.d}</p></div></header>${m.v()}<div class="pie"><span>Desde <b style="color:var(--ink)">${cop(x.precio)}</b> · parecido a lo hecho en ${esc(m.como)}</span><a class="b p" href="cotizador/index.html" data-cot="${m.x}">Agregar a mi cotización</a></div>`;
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === act)); m.d2?.();
  }
  const foco = (sel) => caja.querySelector(sel)?.focus({preventScroll:true});
  tabs.innerHTML = Object.entries(M).map(([k, m]) => `<button type="button" role="tab" data-t="${k}">${m.n}</button>`).join('');
  tabs.onclick = e => { const t = e.target.dataset.t; if (t) { act = t; pinta(); } };
  caja.addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
    if (d.a === 'ped') { const N = [['Mateo L.','Bol decorado',100000],['Valeria C.','Tazón aromático',60000],['Diego H.','Vela en vaso',15000]][E.ped.length % 3]; E.ped.unshift([String(++E.num), ...N, 'Nuevo']); if (E.ped.length > 8) E.ped.pop(); E.q = ''; pinta(); foco('[data-a=ped]'); }
    if (d.per) { E.per = d.per; pinta(); foco(`[data-per=${d.per}]`); }
    if (d.c) { E.col = d.c; caja.querySelector('#z svg').style.setProperty('--z', d.c); caja.querySelectorAll('.sw').forEach(s => s.setAttribute('aria-pressed', s === b)); }
    if (d.a === 'paso') { const v = E.paso, n = (v + 1) % 4, paq = $('paq'), an = $('an'), de = paq.style.transform, di = an.getAttribute('stroke-dasharray'); E.paso = n; pinta(); if (n) { const p = $('paq'), a = $('an'), pf = p.style.transform, af = a.getAttribute('stroke-dasharray'); p.style.transition = a.style.transition = 'none'; p.style.transform = de; a.setAttribute('stroke-dasharray', di); p.getBoundingClientRect(); p.style.transition = ''; a.style.transition = 'stroke-dasharray 1s cubic-bezier(.4,0,.2,1)'; p.style.transform = pf; a.setAttribute('stroke-dasharray', af); } foco('[data-a=paso]'); }
    if (d.d) { E.dia = +d.d; E.hora = null; pinta(); foco(`[data-d="${d.d}"]`); }
    if (d.h) { E.hora = d.h; pinta(); foco(`[data-h="${d.h}"]`); }
    if (d.cot) { try { const K = 'cotizador-v1', x = P.extras.find(x => x.id === d.cot); let s = Motor.leer(localStorage.getItem(K) || '') || Motor.leer('corporativa'); if (!x.para.includes(s.tipo)) s = Motor.leer(x.para.includes('corporativa') ? 'corporativa' : x.para[0]); s.extras[d.cot] = 1; localStorage.setItem(K, Motor.codigo(s)); } catch (e) {} }
  });
  caja.addEventListener('change', e => { const p = e.target.dataset.p; if (p) { E.ped.find(x => x[0] === p)[4] = e.target.value; pinta(); foco(`[data-p="${p}"]`); } });
  caja.addEventListener('input', e => {
    if (e.target.id === 'm-q') { E.q = e.target.value; const c = e.target.selectionStart; pinta(); const q = $('m-q'); q.focus({preventScroll:true}); q.setSelectionRange(c, c); }
    if (e.target.id === 'm-r') { E.aho = +e.target.value; $('m-a').textContent = cop(E.aho); $('m-m').textContent = Math.ceil(E.meta / E.aho); }
  });
  caja.addEventListener('submit', e => { e.preventDefault(); const c = $('m-c').value, v = Math.abs(+$('m-v').value); if (v) { E.mov.push([c, '', c === 'Ventas' ? v : -v]); pinta(); foco('#m-v'); } });
  pinta();
  return {abrir(k) { if (M[k]) { act = k; pinta(); } }};
})();
