// Cálculo compartido por el cotizador y la propuesta. No tiene precios: vienen de datos/precios.js
window.Motor = (() => {
  const P = window.PRECIOS, cop = n => '$' + Math.round(n).toLocaleString('es-CO');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tipo = s => P.tipos.find(t => t.id === s.tipo);
  const disponibles = s => P.extras.filter(e => e.para.includes(s.tipo));
  function calcular(s) {
    const t = tipo(s), lineas = [{nombre:t.nombre, valor:t.base}]; let [a,b] = t.dias;
    for (const e of disponibles(s)) { const n = s.extras[e.id] || 0; if (!n) continue;
      lineas.push({nombre:e.max ? `${e.nombre} (${n})` : e.nombre, valor:e.precio * n}); a += e.dias * n; b += e.dias * n; }
    const sub = lineas.reduce((x, l) => x + l.valor, 0);
    if (s.urgente) { lineas.push({nombre:`Entrega urgente (${P.urgencia * 100} %)`, valor:sub * P.urgencia}); a = Math.ceil(a * .65); b = Math.ceil(b * .65); }
    return {t, lineas, total:lineas.reduce((x, l) => x + l.valor, 0), dias:[a,b], mant:P.mantenimiento.find(m => m.id === s.mant)};
  }
  // Código corto que resume la selección: tienda.animacion.productos-2.m-basico.urgente
  const codigo = s => [s.tipo, ...disponibles(s).filter(e => s.extras[e.id]).map(e => e.max ? `${e.id}-${s.extras[e.id]}` : e.id), ...(s.mant !== 'no' ? ['m-' + s.mant] : []), ...(s.urgente ? ['urgente'] : [])].join('.');
  function leer(c) {
    const p = String(c).trim().toLowerCase().split('.'), s = {tipo:p.shift(), extras:{}, mant:'no', urgente:false};
    if (!tipo(s)) return null;
    for (const x of p) { if (x === 'urgente') { s.urgente = true; continue; }
      const [id, v] = x.split('-'); if (id === 'm') { if (P.mantenimiento.some(m => m.id === v)) s.mant = v; continue; }
      const e = disponibles(s).find(e => e.id === id); if (e) s.extras[id] = e.max ? Math.min(e.max, Math.max(1, parseInt(v) || 1)) : 1; }
    return s;
  }
  return {P, cop, esc, tipo, disponibles, calcular, codigo, leer};
})();
