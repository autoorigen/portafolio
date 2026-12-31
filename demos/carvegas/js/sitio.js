/* Página pública y navegación entre página y panel */
{
  const $ = id => document.getElementById(id), elegidos = new Set();
  const PUBLICO = [['inicio', 'Taller'], ['tiendas', 'Tiendas'], ['mi-carro', 'Mi carro'], ['contacto', 'Cita'], ['ingreso', 'Ingresar']];

  $('lista-servicios').innerHTML = SERVICIOS.map(s => `<button type="button" data-s="${s.id}" aria-pressed="false">${s.n}</button>`).join('');

  function mensaje() {
    const n = $('c-nombre').value.trim(), v = $('c-vehiculo').value.trim(), d = $('c-detalle').value.trim();
    const s = SERVICIOS.filter(x => elegidos.has(x.id)).map(x => x.n);
    $('c-servicios').textContent = s.length ? 'Servicios: ' + s.join(', ') : 'Marca lo que necesitas o escribe solo lo que le pasa.';
    const t = ['Hola, quiero pedir una cita en CarVegas.', n && 'Nombre: ' + n, v && 'Vehículo: ' + v, s.length && 'Servicios: ' + s.join(', '), d && 'Detalle: ' + d].filter(Boolean).join('\n');
    $('c-enviar').href = `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(t)}`;
  }
  $('cita').addEventListener('input', mensaje);
  $('cita').addEventListener('submit', e => e.preventDefault());
  $('lista-servicios').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const id = b.dataset.s, si = !elegidos.has(id);
    si ? elegidos.add(id) : elegidos.delete(id);
    b.setAttribute('aria-pressed', si); mensaje();
  });
  window.Cita = { sumar(id) { const b = document.querySelector(`[data-s=${id}]`); if (b && !elegidos.has(id)) b.click(); } };
  mensaje(); Tienda.iniciar();

  /* consulta del cliente: placa y código que recibe por WhatsApp */
  const PASOS_CLIENTE = ESTADOS, esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  $('mc-placa').addEventListener('input', e => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
  $('f-micarro').addEventListener('submit', async e => { e.preventDefault(); const p = $('mc-placa').value, c = $('mc-codigo').value.trim(), r = $('mc-r'); if (!p || !c) { r.innerHTML = '<p>Escribe la placa y el código.</p>'; return; } r.innerHTML = '<p>Buscando…</p>'; let d; try { d = await Almacen.consultar(p, c); } catch (x) { r.innerHTML = '<p>No pudimos consultar ahora. Inténtalo en un momento o escríbenos por WhatsApp.</p>'; return; }
    if (!d) { r.innerHTML = '<p>No encontramos esa placa con ese código. Revisa el mensaje de WhatsApp que te enviamos.</p>'; return; } const li = d.trabajos.filter(t => t.e === 'listo').length, f = d.entrega.split('-').map(Number), cu = new Date(f[0], f[1] - 1, f[2]).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    r.innerHTML = `<p class="mc-t"><span class="placa grande">${esc(p)}</span> <b>${esc(d.carro)}</b></p><h3>${esc(PASOS_CLIENTE[d.estado])}</h3><ol class="mc-pasos">${PASOS_CLIENTE.map((t, i) => `<li class="${i < d.estado ? 'ya' : ''}"${i === d.estado ? ' aria-current="step"' : ''}>${t}</li>`).join('')}</ol><p>${d.estado === 6 ? 'Entregado.' : d.estado === 5 ? 'Ya puedes recogerlo.' : `Entrega prevista: ${cu}.`}${d.trabajos.length ? ` ${li} de ${d.trabajos.length} trabajos terminados.` : ''}</p><ul class="lista">${d.trabajos.map(t => `<li><div>${esc(t.t)}</div><b class="t-${esc(t.e)}">${{ pendiente: 'Pendiente', proceso: 'En proceso', listo: 'Listo' }[t.e] || ''}</b></li>`).join('')}</ul>`; });

  function ruta() {
    let h = location.hash.slice(1) || 'inicio'; if (h === 'tienda' || h === 'servicios') h = h === 'tienda' ? 'tiendas' : 'inicio'; const interno = Panel.vistas.includes(h) || h === 'ingreso', tienda = Tienda.paginas.includes(h), antes = !$('publico').hidden;
    if (window.Local && Local.modo() !== 'historia') Local.cerrar();
    $('publico').hidden = interno || tienda; $('panel').hidden = !interno; $('tienda').hidden = !tienda;
    $('nav').innerHTML = (interno ? Panel.menu() : PUBLICO).map(([id, t]) => `<a href="#${id}"${id === h || (tienda && id === 'tiendas') ? ' aria-current="page"' : ''}>${t}</a>`).join('');
    if (interno) { Panel.abrir(h); scrollTo(0, 0); } else if (tienda) { Tienda.abrir(h); scrollTo({ top: 0, behavior: 'instant' }); }
    else if (h === 'inicio') scrollTo({ top: 0, behavior: antes ? 'smooth' : 'instant' }); else if (h !== 'pedido') { const d = $(h === 'inicio' ? 'c-inicio' : h); d && d.scrollIntoView({ behavior: antes ? 'smooth' : 'instant', block: d.classList.contains('cap') ? 'center' : 'start' }); }
    window.Historia && Historia.seguir(); $('nav').querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  addEventListener('hashchange', ruta);

  const hot = window.claude && window.claude.hot, campos = ['c-nombre', 'c-vehiculo', 'c-detalle'];
  const volver = d => { if (d && d.panel) Panel.restaurar(d.panel); campos.forEach((c, i) => { if (d && d.cita) $(c).value = d.cita[i] || ''; }); mensaje(); ruta(); Almacen.iniciar(); };
  hot && hot.snapshot && hot.snapshot(() => ({ panel: Panel.estado(), cita: campos.map(c => $(c).value) }));
  hot && hot.ready ? hot.ready(volver) : volver(hot && hot.data);
}
