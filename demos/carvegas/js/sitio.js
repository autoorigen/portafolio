/* Página pública y navegación entre página y panel */
{
  const $ = id => document.getElementById(id), elegidos = new Set();
  const PUBLICO = [['servicios', 'Servicios'], ['tienda', 'Tienda'], ['contacto', 'Cita'], ['ingreso', 'Ingresar']];

  $('lista-servicios').innerHTML = SERVICIOS.map(s => `<article class="serv"><h3>${s.n}</h3>
    <button type="button" class="btn chico sumar" data-s="${s.id}" aria-pressed="false" aria-label="Agregar ${s.n} a la cita">Agregar</button>
    <p>${s.d}</p><p class="cuando"><b>Ven si:</b> ${s.c}</p>
    <button type="button" class="ver" data-z="${s.zona}" aria-label="Ver cómo se hace: ${s.n}">Ver cómo se hace</button></article>`).join('');

  function mensaje() {
    const n = $('c-nombre').value.trim(), v = $('c-vehiculo').value.trim(), d = $('c-detalle').value.trim();
    const s = SERVICIOS.filter(x => elegidos.has(x.id)).map(x => x.n);
    $('c-servicios').textContent = s.length ? 'Servicios: ' + s.join(', ') : 'Aún no has marcado servicios. Puedes escribir solo lo que le pasa.';
    const t = ['Hola, quiero pedir una cita en CarVegas.', n && 'Nombre: ' + n, v && 'Vehículo: ' + v, s.length && 'Servicios: ' + s.join(', '), d && 'Detalle: ' + d].filter(Boolean).join('\n');
    $('c-enviar').href = `https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(t)}`;
  }
  $('cita').addEventListener('input', mensaje);
  $('cita').addEventListener('submit', e => e.preventDefault());
  $('lista-servicios').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.z) { window.irAZona && window.irAZona(b.dataset.z); $('inicio').scrollIntoView(); return; }
    const id = b.dataset.s, si = !elegidos.has(id);
    si ? elegidos.add(id) : elegidos.delete(id);
    b.setAttribute('aria-pressed', si); b.textContent = si ? 'Agregado' : 'Agregar'; mensaje();
  });
  window.Cita = { sumar(id) { const b = document.querySelector(`[data-s=${id}]`); if (b && !elegidos.has(id)) b.click(); } };
  mensaje(); Tienda.iniciar();

  function ruta() {
    const h = location.hash.slice(1) || 'inicio', interno = Panel.vistas.includes(h) || h === 'ingreso';
    $('publico').hidden = interno; $('panel').hidden = !interno;
    const enlaces = interno ? Panel.menu() : PUBLICO;
    $('nav').innerHTML = enlaces.map(([id, t]) => `<a href="#${id}"${id === h ? ' aria-current="page"' : ''}>${t}</a>`).join('');
    if (interno) { Panel.abrir(h); scrollTo(0, 0); }
    else document.getElementById(h)?.scrollIntoView();
    $('nav').querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  addEventListener('hashchange', ruta);

  const hot = window.claude && window.claude.hot, campos = ['c-nombre', 'c-vehiculo', 'c-detalle'];
  const volver = d => { if (d && d.panel) Panel.restaurar(d.panel); campos.forEach((c, i) => { if (d && d.cita) $(c).value = d.cita[i] || ''; }); mensaje(); ruta(); Almacen.iniciar(); };
  hot && hot.snapshot && hot.snapshot(() => ({ panel: Panel.estado(), cita: campos.map(c => $(c).value) }));
  hot && hot.ready ? hot.ready(volver) : volver(hot && hot.data);
}
