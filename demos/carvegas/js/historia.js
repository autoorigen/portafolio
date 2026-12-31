/* La página como historia: cada capítulo mueve la cámara a un punto del taller al bajar. p = dónde está el ojo, l = hacia dónde mira. */
{
  const wa = `https://wa.me/${NEGOCIO.whatsapp}`;
  const CAP = [
    { id: 'inicio', p: [-23.5, 2.5, 21], l: [-3, 3.9, 3], tr: 1, h: 'Todo para tu carro en un solo taller', t: 'Baja y entra a CarVegas: así cuidamos tu carro, puesto por puesto.', b: [['#contacto', 'Pedir cita', 'amarillo']], g: 1 },
    { id: 'llegada', p: [10.5, 1.7, 20.5], l: [1.2, 2.2, 6], tr: 1, h: 'Llegas por la Calle 38 Sur', t: 'Entras derecho desde la calle. Puedes traer cita o llegar con la duda; aquí la resolvemos.' },
    { id: 'recepcion', p: [2.9, 1.7, 9.0], l: [.4, 1.5, -1.5], z: ['ingreso'], h: 'Primero te escuchamos', t: 'Anotamos qué le pasa, el kilometraje y cómo llega el carro. Desde ahí todo queda en su hoja de vida.', m: 'ingreso', mt: 'Ver el recorrido' },
    { id: 'zona-llantas', p: [3.7, 1.65, 2.2], l: [9.2, 1.3, 4.9], z: ['llantas'], h: 'Llantas que sí le quedan', t: 'Escoge rin, ancho, perfil y labrado, y míralos armados antes de comprar.', m: 'llantas', mt: 'Escoger mi rin', s: 'llantas', tienda: ['#tienda-llantas', 'Tienda de llantas'] },
    { id: 'zona-suspension', p: [2.35, 1.6, .9], l: [-2.1, 1.75, 5], z: ['suspension'], h: 'Lo que te frena y te sostiene', t: 'Subimos el carro y te mostramos la pieza gastada junto a la nueva. Tú decides con los ojos.', m: 'suspension', mt: 'Ver frenos y suspensión', s: 'frenos,suspension' },
    { id: 'zona-alineacion', p: [-3.9, 1.75, 1.1], l: [-9.1, 1.1, 5.3], z: ['alineacion'], h: 'Derecho, sin que el timón tiemble', t: 'Alineación y balanceo son una sola línea: primero los ángulos, después el peso de cada rueda.', m: 'alineacion', mt: 'Alinear y balancear', s: 'alineacion' },
    { id: 'zona-lubricantes', p: [-5.3, 1.65, -.7], l: [-8.9, 1.0, -7], z: ['lubricacion'], h: 'Aceite fresco, motor tranquilo', t: 'Grado correcto, filtro nuevo y el próximo cambio anotado con su kilometraje.', m: 'lubricacion', mt: 'Ver el cambio de aceite', s: 'lubricacion', tienda: ['#tienda-lubricantes', 'Tienda de lubricantes'] },
    { id: 'zona-mecanica', p: [-.2, 1.7, -.9], l: [-3.2, 1.15, -7.2], z: ['mecanica'], h: 'El motor, pieza por pieza', t: 'Antes de cambiar algo, buscamos la causa. Abre el motor y mira qué hace cada parte.', m: 'mecanica', mt: 'Abrir el motor', s: 'mecanica', tienda: ['#tienda-repuestos', 'Tienda de repuestos'] },
    { id: 'zona-escaner', p: [-.35, 1.6, -1.6], l: [.75, 1.35, -3.9], z: ['escaner'], h: 'El carro también habla', t: 'El escáner OBD2 lee los códigos de falla y quedan guardados en la historia del vehículo.', m: 'escaner', mt: 'Leer un código', s: 'escaner' },
    { id: 'zona-baterias', p: [2.75, 1.65, -4.9], l: [2.85, 1.2, -9.2], z: ['baterias'], h: 'Que encienda a la primera', t: 'Medimos la carga y el alternador antes de venderte una batería que quizá no necesitas.', m: 'baterias', mt: 'Probar una batería', s: 'baterias' },
    { id: 'zona-pintura', p: [3.9, 1.75, -1.0], l: [9, .95, -6], z: ['pintura'], h: 'Como si nunca hubiera pasado', t: 'Enderezamos la lámina, igualamos el tono y terminamos en cabina.', m: 'pintura', mt: 'Probar un color', s: 'pintura' },
    { id: 'salida', p: [2.9, 1.7, 7.6], l: [2.9, 1.6, 16], paso: 1 },
    { id: 'entrega', p: [13.5, 2.1, 21.5], l: [-1.5, 3.5, 5], tr: 1, h: 'Y sales rodando', t: 'Te avisamos por WhatsApp en cada paso y te entregamos el carro con su hoja de vida al día.', b: [['#contacto', 'Pedir cita', 'amarillo']] }
  ];
  const caja = document.getElementById('capitulos'), indice = document.getElementById('indice');
  caja.innerHTML = CAP.map((c, i) => c.paso ? `<div class="cap paso" data-i="${i}"></div>` : `<article class="cap" id="${c.id === 'inicio' ? 'c-inicio' : c.id}" data-i="${i}"><div class="tarjeta">${i ? `<h2>${c.h}</h2>` : `<h1>${c.h}</h1>`}<p>${c.t}</p><div class="fila">${c.m ? `<button type="button" class="btn amarillo" data-m="${c.m}">${c.mt}</button>` : ''}${(c.b || []).map(([h, t, k]) => `<a class="btn ${k}" href="${h}">${t}</a>`).join('')}${c.tienda ? `<a class="btn linea" href="${c.tienda[0]}">${c.tienda[1]}</a>` : ''}${c.s ? `<button type="button" class="enlace" data-cita="${c.s}">Agregar a mi cita</button>` : ''}</div></div></article>`).join('');
  indice.innerHTML = CAP.map((c, i) => c.paso ? '' : `<button type="button" data-i="${i}" aria-label="${c.h}"></button>`).join('');
  const arts = [...caja.children], quieto = matchMedia('(prefers-reduced-motion:reduce)').matches; let act = -1, trafico = null;
  const mezcla = (a, b, t) => a.map((x, k) => x + (b[k] - x) * t), suave = t => t * t * (3 - 2 * t);
  function seguir(ya) {
    if (document.getElementById('publico').hidden) return; const m = innerHeight * .5, cs = arts.map(a => { const r = a.getBoundingClientRect(); return r.top + r.height / 2; }); let i = 0; while (i < cs.length - 2 && cs[i + 1] < m) i++;
    let t = (m - cs[i]) / (cs[i + 1] - cs[i]); t = Math.max(0, Math.min(1, t)); t = suave(Math.max(0, Math.min(1, (t - .22) / .56))); const a = CAP[i], b = CAP[i + 1], n = t < .5 ? i : i + 1, c = CAP[n];
    if (n !== act) { act = n; indice.querySelectorAll('button').forEach(q => q.toggleAttribute('aria-current', +q.dataset.i === n)); arts.forEach((q, k) => q.classList.toggle('activo', k === n)); }
    if (!window.Local) return; const tr = !!(a.tr || b.tr) && !(i > 1 && i < CAP.length - 3); if (tr !== trafico && window.Ingreso) { trafico = tr; Ingreso.permitir(tr); }
    Local.historia(mezcla(a.p, b.p, t), mezcla(a.l, b.l, t), { p: c.p, l: c.l, zonas: c.z }, ya);
  }
  let pide = false; addEventListener('scroll', () => { if (!pide) { pide = true; requestAnimationFrame(() => { pide = false; seguir(); }); } }, { passive: true }); addEventListener('resize', () => seguir());
  caja.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) return window.irAZona && window.irAZona(b.dataset.m); if (b.dataset.cita) { b.dataset.cita.split(',').forEach(s => Cita.sumar(s)); b.textContent = 'Agregado a tu cita'; b.disabled = true; } });
  indice.addEventListener('click', e => { const b = e.target.closest('button'); if (b) arts[+b.dataset.i].scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' }); });
  document.addEventListener('local-listo', () => setTimeout(() => seguir(true), 0)); document.addEventListener('volver-historia', () => seguir()); window.Historia = { seguir };
  arts[0].classList.add('activo');
}
