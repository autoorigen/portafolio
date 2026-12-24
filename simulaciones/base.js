// Piezas comunes de las simulaciones
const S = {}, vivos = [], app = document.getElementById('app');
const cop = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('es-CO');
const corto = n => { const a = Math.abs(n), s = n < 0 ? '−$' : '$'; return a >= 1e6 ? s + (a / 1e6).toLocaleString('es-CO', {maximumFractionDigits:1}) + ' M' : a >= 1000 ? s + Math.round(a / 1000) + ' mil' : s + Math.round(a); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => app.querySelector(s), $$ = s => [...app.querySelectorAll(s)];
const cada = (f, ms) => vivos.push(setInterval(() => { if (!document.hidden) f(); }, ms));
// Toques: cada botón lleva data-a="acción" y, si hace falta, data-v="valor"
const toques = f => { app.onclick = e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) f(b.dataset.a, b.dataset.v, b); }; };
const pest = (l, act, a = 'ver') => `<nav class="pest">${l.map(([k, n]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${k === act}">${n}</button>`).join('')}</nav>`;

// Aro de avance
const aro = (v, color, txt, r = 30) => { const c = 2 * Math.PI * r; return `<svg class="aro" viewBox="0 0 80 80" role="img" aria-label="${txt}: ${Math.round(v)} de 100"><circle cx="40" cy="40" r="${r}" fill="none" stroke="currentColor" opacity=".15" stroke-width="8"/><circle cx="40" cy="40" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${c * v / 100} ${c}" transform="rotate(-90 40 40)"/><text x="40" y="46" text-anchor="middle">${Math.round(v)}</text></svg>`; };

// Manómetro de 240 grados. poner(valor) mueve la aguja
const P2 = (cx, cy, r, g) => [cx + r * Math.cos((g - 210) * Math.PI / 180), cy + r * Math.sin((g - 210) * Math.PI / 180)].map(n => n.toFixed(1)).join(' ');
const arco = (r, a, b) => `M${P2(60, 60, r, a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${P2(60, 60, r, b)}`;
function mano(m) { // {id, n, u, min, max, ok:[a,b], d}
  const g = v => Math.max(0, Math.min(240, (v - m.min) / (m.max - m.min) * 240));
  return `<button class="mano" data-a="graf" data-v="${m.id}" aria-label="${m.n}, ver gráfica"><svg viewBox="0 0 120 104"><path d="${arco(48, 0, 240)}" class="pi"/>${m.ok ? `<path d="${arco(48, g(m.ok[0]), g(m.ok[1]))}" class="ok"/>` : ''}${[...Array(9)].map((_, i) => `<path d="M${P2(60, 60, 41, i * 30)}L${P2(60, 60, i % 2 ? 38 : 35, i * 30)}" class="ra"/>`).join('')}<g class="ag" id="ag-${m.id}"><path d="M60 62.5L22 60L60 57.5Z"/></g><circle cx="60" cy="60" r="5" class="ce"/><text x="60" y="88" text-anchor="middle" class="va" id="va-${m.id}">--</text><text x="60" y="101" text-anchor="middle" class="un">${m.u}</text></svg><span>${m.n}</span></button>`;
}
function pon(m, v) { const a = $('#ag-' + m.id), t = $('#va-' + m.id); if (!a) return; const g = Math.max(0, Math.min(240, (v - m.min) / (m.max - m.min) * 240)); a.style.transform = `rotate(${g - 30}deg)`; t.textContent = v.toLocaleString('es-CO', {minimumFractionDigits:m.d || 0, maximumFractionDigits:m.d || 0}); t.classList.toggle('mal', !!m.ok && (v < m.ok[0] || v > m.ok[1])); }

// Gráfica de línea o columnas. series: [{n, c, v:[...], pun}]
function grafica(caja, {x, series, tipo = 'linea', fmt = corto, alto = 220, top, marca}) {
  const W = caja.clientWidth || 320, H = alto, iz = 50, ab = 24, ar = 14, todos = series.flatMap(s => s.v.filter(n => n != null)), mx0 = top ?? Math.max(...todos, 1), mn = Math.min(0, ...todos);
  const bruto = (mx0 - mn) / 4, p10 = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(k => k * p10).find(p => p >= bruto * .999), hi = top ?? Math.ceil(mx0 / paso) * paso, lo = Math.floor(mn / paso) * paso;
  const y = v => ar + (H - ar - ab) * (1 - (v - lo) / (hi - lo)), g = (W - iz - 8) / (tipo === 'col' ? x.length : Math.max(1, x.length - 1)), px = i => iz + g * (tipo === 'col' ? i + .5 : i);
  let o = ''; for (let v = lo; v <= hi + paso * .01; v += paso) o += `<line x1="${iz}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="gr"/><text x="${iz - 7}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`;
  const salto = Math.ceil(x.length * 46 / (W - iz)); x.forEach((t, i) => { if (i % salto === 0) o += `<text x="${px(i)}" y="${H - 6}" text-anchor="${tipo !== 'col' && i === 0 ? 'start' : tipo !== 'col' && i === x.length - 1 ? 'end' : 'middle'}">${t}</text>`; });
  if (tipo === 'col') { const an = Math.min(22, (g - 6) / series.length); series.forEach((s, k) => s.v.forEach((v, i) => { const h = Math.max(1, Math.abs(y(v) - y(0))), X = px(i) - an * series.length / 2 + k * an + 1; o += `<rect x="${X}" y="${Math.min(y(v), y(0))}" width="${Math.max(2, an - 2)}" height="${h}" rx="3" fill="${s.c}"/>`; })); }
  else series.forEach(s => { const pt = s.v.map((v, i) => v == null ? null : `${px(i).toFixed(1)} ${y(v).toFixed(1)}`).filter(Boolean); o += `<path d="M${pt.join('L')}" fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round" ${s.pun ? 'stroke-dasharray="6 6"' : ''}/>`; });
  if (marca) o += `<circle cx="${px(marca[0])}" cy="${y(marca[1])}" r="6" fill="${marca[2]}" stroke="var(--papel)" stroke-width="2"/>`;
  caja.innerHTML = `<svg viewBox="0 0 ${W} ${H}" style="height:${H}px" role="img" aria-label="${series.map(s => s.n).join(' y ')}">${o}<line class="cu" y1="${ar}" y2="${H - ab}" visibility="hidden"/></svg><div class="tip" hidden></div>`;
  const sv = caja.firstChild, cu = caja.querySelector('.cu'), tp = caja.querySelector('.tip');
  sv.onpointermove = sv.onpointerdown = e => { const r = sv.getBoundingClientRect(), i = Math.max(0, Math.min(x.length - 1, tipo === 'col' ? Math.floor((e.clientX - r.left - iz) / g) : Math.round((e.clientX - r.left - iz) / g))); cu.setAttribute('x1', px(i)); cu.setAttribute('x2', px(i)); cu.setAttribute('visibility', tipo === 'col' ? 'hidden' : 'visible'); tp.hidden = false; tp.innerHTML = `<b>${x[i]}</b>${series.map(s => s.v[i] == null ? '' : `<br><i style="background:${s.c}"></i>${s.n} ${fmt(s.v[i])}`).join('')}`; tp.style.left = Math.max(64, Math.min(W - 74, px(i))) + 'px'; };
  sv.onpointerleave = () => { tp.hidden = true; cu.setAttribute('visibility', 'hidden'); };
}
