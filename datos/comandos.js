// Demo de personalización por instrucciones. Entiende una lista fija de órdenes, sin conexión a ninguna IA.
{
  const $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const plano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const COL = {azul:'#1240e0', verde:'#0d7a3e', rojo:'#b3202a', morado:'#6d28c9', naranja:'#b04a00', rosado:'#b81f6b', negro:'#16181f', cafe:'#6b3f1d'};
  const inicio = () => ({nombre:'Mi tienda', mensaje:'Pide hoy y recibe mañana', color:'azul', oscuro:false, domicilios:false, grande:false,
    items:[['Vela en vaso',15000],['Tazón aromático',60000],['Bol decorado',100000]]});
  let a = inicio(), hist = [], reg = [];
  const cop = n => '$' + n.toLocaleString('es-CO');
  // "25 mil", "$25.000" y "25000" valen lo mismo
  const plata = t => { const m = plano(t).match(/^\$?\s*([\d.,]+)\s*(mil)?$/); if (!m) return NaN; const n = parseInt(m[1].replace(/[.,]/g, '')); return m[2] ? n * 1000 : n; };
  const busca = t => { const q = plano(t).trim(); return q ? a.items.findIndex(i => plano(i[0]).includes(q)) : -1; };
  const REGLAS = [
    [/^(?:cambia(?:r)? |pon(?:er)? )?(?:el )?nombre (?:a |por |de la tienda a )?(.+)$/i, m => { a.nombre = m[1].slice(0, 28); return `La tienda ahora se llama ${a.nombre}`; }],
    [/^(?:cambia(?:r)? |pon(?:er)? )?(?:el )?mensaje (?:a |por )?(.+)$/i, m => { a.mensaje = m[1].slice(0, 60); return 'Mensaje actualizado'; }],
    [/^(?:cambia(?:r)? |pon(?:er)? |usa(?:r)? )?(?:el )?color (?:a |en |por )?(\S+)$/i, m => { const c = plano(m[1]); if (!COL[c]) return {no:`Colores disponibles: ${Object.keys(COL).join(', ')}`}; a.color = c; return `Color ${m[1]} aplicado`; }],
    [/^(?:agrega(?:r)?|a[ñn]ade|a[ñn]adir) (?:el |la |un |una )?(?:producto )?(.+?) (?:a|por|en|de) (\$?\s*[\d.,]+(?:\s*mil)?)$/i, m => { const p = plata(m[2]); if (!(p > 0)) return {no:'Escribe un precio válido, como $25.000'}; if (a.items.length >= 6) return {no:'La demo llega hasta 6 productos. Quita uno primero.'}; a.items.push([m[1].slice(0, 30), p]); return `${m[1]} agregado a ${cop(p)}`; }],
    [/^(?:cambia(?:r)?|sube|subir|baja|bajar|pon(?:er)?) (?:el )?precio (?:de |del )?(?:la |el )?(.+?) (?:a|en|por) (\$?\s*[\d.,]+(?:\s*mil)?)$/i, m => { const i = busca(m[1]), p = plata(m[2]); if (i < 0) return {no:`No encuentro “${m[1]}” en la tienda`}; if (!(p > 0)) return {no:'Escribe un precio válido, como $25.000'}; a.items[i] = [a.items[i][0], p]; return `${a.items[i][0]} ahora vale ${cop(p)}`; }],
    [/^(quita(?:r)?|borra(?:r)?|elimina(?:r)?|desactiva(?:r)?) (?:los )?domicilios?$/i, () => { a.domicilios = false; return 'Domicilios desactivados'; }],
    [/^(activa(?:r)?|pon(?:er)?|agrega(?:r)?) (?:los )?domicilios?$/i, () => { a.domicilios = true; return 'Domicilios activados'; }],
    [/^(?:quita(?:r)?|borra(?:r)?|elimina(?:r)?) (?:el |la )?(?:producto )?(.+)$/i, m => { const i = busca(m[1]); if (i < 0) return {no:`No encuentro “${m[1]}” en la tienda`}; return `${a.items.splice(i, 1)[0][0]} salió de la tienda`; }],
    [/^(?:pon(?:er)? |activa(?:r)? )?(?:el )?modo (oscuro|claro)$/i, m => { a.oscuro = plano(m[1]) === 'oscuro'; return `Modo ${m[1].toLowerCase()} activado`; }],
    [/^(?:pon(?:er)? )?(?:la )?letra (grande|normal)$/i, m => { a.grande = plano(m[1]) === 'grande'; return `Letra ${m[1].toLowerCase()} aplicada`; }]
  ];
  function pinta() {
    const t = $('tel'); t.style.setProperty('--c', COL[a.color]); t.classList.toggle('osc', a.oscuro); t.classList.toggle('gr', a.grande);
    t.innerHTML = `<div class="tcab"><b>${esc(a.nombre)}</b><span>${esc(a.mensaje)}</span></div>${a.domicilios ? '<div class="tdom">Domicilios en toda la ciudad</div>' : ''}<ul>${a.items.map(([n, p]) => `<li><span>${esc(n)}<small>${cop(p)}</small></span><i>Agregar</i></li>`).join('') || '<li>Sin productos todavía</li>'}</ul><div class="tpie">Pedir por WhatsApp</div>`;
    $('reg').innerHTML = reg.slice(-4).reverse().map(([o, r, no]) => `<li class="${no ? 'no' : ''}"><b>${esc(o)}</b><span>${esc(r)}</span></li>`).join('');
  }
  function ejecuta(txt) {
    const o = txt.trim().replace(/[.!]+$/, ''); if (!o) return;
    const p = plano(o);
    if (p === 'deshacer' || p === 'deshaz') { const h = hist.pop(); if (h) { a = h; reg.push([o, 'Volvimos a la versión anterior']); } else reg.push([o, 'No hay cambios para deshacer', 1]); return pinta(); }
    if (p === 'reiniciar') { hist.push(structuredClone(a)); a = inicio(); reg.push([o, 'La app quedó como al principio']); return pinta(); }
    for (const [re, fn] of REGLAS) { const m = o.match(re); if (!m) continue;
      const antes = structuredClone(a), r = fn(m);
      if (r.no) reg.push([o, r.no, 1]); else { hist.push(antes); reg.push([o, r]); }
      return pinta(); }
    reg.push([o, 'No conozco esa orden. Prueba con una de los ejemplos.', 1]); pinta();
  }
  $('orden-f').addEventListener('submit', e => { e.preventDefault(); ejecuta($('orden').value); $('orden').value = ''; });
  $('ejem').addEventListener('click', e => { if (e.target.tagName === 'BUTTON') ejecuta(e.target.textContent); });
  pinta();
}
