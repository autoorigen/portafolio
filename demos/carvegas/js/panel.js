/* Panel interno: taller, recepción, cotizador, hojas de vida, finanzas y base de datos */
const Panel = (() => {
  const app = document.getElementById('app'), aviso = document.getElementById('aviso');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = n => '$' + Math.round(n || 0).toLocaleString('es-CO');
  const num = v => { const n = Number(String(v ?? '').replace(/[^\d-]/g, '')); return isFinite(n) ? n : 0; };
  const nid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const dia = f => { if (!f) return 'sin fecha'; const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: a === new Date().getFullYear() ? undefined : 'numeric' }); };
  const serv = id => SERVICIOS.find(s => s.id === id)?.n || SERVICIOS_ANTERIORES[id] || 'Trabajo';
  const placa = (p, g = '') => `<span class="placa ${g}">${esc(p)}</span>`;
  const opciones = (l, v) => l.map(o => { const [a, b] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(a)}"${String(a) === String(v ?? '') ? ' selected' : ''}>${esc(b)}</option>`; }).join('');
  const A = Almacen;

  const recVacia = () => ({ promo: false, placa: '', marca: '', linea: '', anio: '', color: '', km: '', combustible: 'Gasolina', cliente: '', tel: '', motivo: '', entrega: fecha(2), gasolina: '1/2', golpes: '', servicios: [], inventario: [] });
  const cotVacia = () => ({ id: '', numero: 0, ordenId: '', placa: '', estado: 'borrador', fecha: fecha(), repuestos: [{ desc: '', cant: 1, costo: 0, precio: 0 }], mano: [{ desc: '', valor: 0 }], descuento: 0, iva: 19, nota: '' });
  const movVacio = () => ({ tipo: 'ingreso', categoria: CATEGORIAS.ingreso[0], concepto: '', valor: '', fecha: fecha(), medio: 'Efectivo', ordenId: '' });
  const PROMOS = [['Cambio de aceite', 'Hola {nombre}, en CarVegas ya va siendo hora del cambio de aceite de tu {vehiculo}. Escríbenos y te separamos el turno.'], ['Alineación', 'Hola {nombre}, trae tu {vehiculo} a CarVegas para alineación y balanceo antes de que se gasten las llantas. ¿Qué día te queda bien?'], ['Revisión de viaje', 'Hola {nombre}, si vas a viajar, en CarVegas revisamos frenos, llantas y niveles de tu {vehiculo}. ¿Te agendamos?']];
  const prodVacio = () => ({ n: '', d: '', cat: 'Llantas', precio: '', existencias: '' });
  let e = { vista: 'taller', rol: '', orden: '', carro: '', filtro: 'activos', buscar: '', tabla: 'vehiculos', mes: fecha().slice(0, 7), rec: recVacia(), cot: cotVacia(), cotAbierta: false, mov: movVacio(), prod: prodVacio(), pro: { filtro: 'todos', texto: PROMOS[0][1] }, esc: { texto: '', rpm: '', temp: '', volt: '', nota: '' }, paso: '', bit: '', tarea: { servicio: 'mecanica', detalle: '' }, ficha: null };
  let mensaje = '', confirmar = '', pendiente = false;

  const PERMISOS = { taller: ['taller', 'recibir', 'cotizador'], admin: ['taller', 'recibir', 'cotizador', 'vehiculos', 'finanzas', 'clientes', 'inventario', 'datos'] };
  const NOMBRES = { taller: 'Taller', recibir: 'Recibir', cotizador: 'Cotizador', vehiculos: 'Hojas de vida', finanzas: 'Finanzas', clientes: 'Clientes', inventario: 'Tienda', datos: 'Base de datos' };
  const puede = v => (PERMISOS[e.rol] || []).includes(v);

  /* ---------- cálculos ---------- */
  function totales(c) {
    const rep = c.repuestos.reduce((s, r) => s + num(r.cant) * num(r.precio), 0), costo = c.repuestos.reduce((s, r) => s + num(r.cant) * num(r.costo), 0);
    const mano = c.mano.reduce((s, r) => s + num(r.valor), 0), base = Math.max(0, rep + mano - num(c.descuento)), iva = Math.round(base * num(c.iva) / 100);
    return { rep, mano, base, iva, total: base + iva, margen: base - costo };
  }
  const cotsDe = id => A.lista('cotizaciones').filter(c => c.ordenId === id).sort((a, b) => b.numero - a.numero);
  const aprobado = id => cotsDe(id).filter(c => c.estado === 'aprobada').reduce((s, c) => s + totales(c).total, 0);
  const pagado = id => A.lista('movimientos').filter(m => m.ordenId === id && m.tipo === 'ingreso').reduce((s, m) => s + num(m.valor), 0);
  const avance = o => o.trabajos.length ? Math.round(o.trabajos.filter(t => t.estado === 'listo').length / o.trabajos.length * 100) : 0;
  const carro = p => A.uno('vehiculos', p) || { placa: p, marca: '', linea: '', cliente: '', tel: '' };
  const wa = (tel, t) => `https://wa.me/${tel ? (String(tel).replace(/\D/g, '').length === 10 ? '57' : '') + String(tel).replace(/\D/g, '') : ''}?text=${encodeURIComponent(t)}`;
  const anotar = (o, texto) => o.bitacora.push({ fecha: fecha(), texto });
  const copia = x => JSON.parse(JSON.stringify(x));

  /* ---------- vistas ---------- */
  const vistas = {
    ingreso: () => `<h2>¿Quién ingresa?</h2>
      <div class="elegir"><button data-a="rol" data-v="taller"><b>Taller</b><span>Recibir vehículos, seguir reparaciones, escanear y cotizar.</span></button>
      <button data-a="rol" data-v="admin"><b>Administración</b><span>Todo lo del taller, más hojas de vida, finanzas y base de datos.</span></button></div>
      <p class="nota">En esta versión los perfiles ordenan el menú, pero no piden contraseña. Los datos los protege la cuenta con la que abres la página. El ingreso con usuario y contraseña va con el servidor propio.</p>`,

    taller() {
      if (e.orden && A.uno('ordenes', e.orden)) return detalle(A.uno('ordenes', e.orden));
      const todas = A.lista('ordenes'), act = todas.filter(o => o.estado < 6);
      if (!todas.length) return `<h2>Taller</h2><div class="vacio"><h3>No hay vehículos en el taller</h3><p>Recibe el primero, o carga ejemplos para ver cómo funciona.</p><div class="fila"><a class="btn azul" href="#recibir">Recibir vehículo</a><button class="btn" data-a="ejemplos">Cargar ejemplos</button></div></div>`;
      const b = e.buscar.toLowerCase();
      const ver = (e.filtro === 'activos' ? act : todas.filter(o => o.estado === +e.filtro)).filter(o => { const v = carro(o.placa); return !b || [o.placa, v.marca, v.linea, v.cliente, o.motivo].join(' ').toLowerCase().includes(b); }).sort((x, y) => x.entrega < y.entrega ? -1 : 1);
      return `<div class="entre"><h2>${act.length} ${act.length === 1 ? 'vehículo' : 'vehículos'} en el taller</h2><a class="btn azul" href="#recibir">Recibir vehículo</a></div>
        <input id="buscar" data-k="buscar" data-r="1" value="${esc(e.buscar)}" placeholder="Buscar por placa, cliente o vehículo" aria-label="Buscar">
        <div class="filtros"><button data-a="filtro" data-v="activos" aria-pressed="${e.filtro === 'activos'}">Todos ${act.length}</button>${ESTADOS.map((s, i) => `<button data-a="filtro" data-v="${i}" aria-pressed="${e.filtro === String(i)}">${s} ${todas.filter(o => o.estado === i).length}</button>`).join('')}</div>
        <div class="autos">${ver.map(o => { const v = carro(o.placa), t = o.estado < 5 && o.entrega < fecha(); return `<button class="auto" data-a="abrir" data-v="${esc(o.id)}">
          <span class="entre">${placa(o.placa)}<span class="estado ${o.estado > 4 ? 'listo' : ''}">${ESTADOS[o.estado]}</span></span>
          <b>${esc(v.marca)} ${esc(v.linea)} ${esc(v.anio || '')}</b><span>${esc(o.motivo)}</span><span class="avance"><i style="width:${avance(o)}%"></i></span>
          <span class="entre nota"><span>${avance(o)}% de los trabajos</span><span class="${t ? 'tarde' : ''}">${o.estado === 6 ? 'Entregado ' + dia(o.salida) : (t ? 'Atrasado: ' : 'Entrega: ') + dia(o.entrega)}</span></span></button>`; }).join('') || '<p>Ningún vehículo coincide.</p>'}</div>`;
    },

    recibir() {
      const r = e.rec, c = (k, t, x = '') => `<label>${t}<input id="r-${k}" data-k="rec.${k}" value="${esc(r[k])}" ${x}></label>`;
      const chk = (l, k) => `<div class="checks">${l.map(([v, t]) => `<label><input type="checkbox" id="${k}-${esc(v)}" data-l="rec.${k}" value="${esc(v)}"${r[k].includes(v) ? ' checked' : ''}>${esc(t)}</label>`).join('')}</div>`;
      return `<h2>Recibir vehículo</h2><form data-f="recibir" class="cols">
        <div class="bloque"><h3>Vehículo</h3><div class="campos">${c('placa', 'Placa', 'required autocapitalize="characters" maxlength="7"')}${c('marca', 'Marca', 'required')}${c('linea', 'Línea', 'required')}${c('anio', 'Modelo (año)', 'inputmode="numeric"')}${c('color', 'Color')}${c('km', 'Kilometraje', 'inputmode="numeric"')}
          <label>Combustible<select id="r-comb" data-k="rec.combustible">${opciones(['Gasolina', 'Diésel', 'Gas y gasolina', 'Híbrido', 'Eléctrico'], r.combustible)}</select></label><label>Nivel de tanque<select id="r-gas" data-k="rec.gasolina">${opciones(['Reserva', '1/4', '1/2', '3/4', 'Lleno'], r.gasolina)}</select></label></div><p class="nota" id="r-aviso">Si la placa ya vino antes, los datos se llenan solos.</p></div>
        <div class="bloque"><h3>Cliente</h3><div class="campos">${c('cliente', 'Nombre', 'required')}${c('tel', 'Celular', 'inputmode="tel"')}</div><div class="checks"><label><input type="checkbox" id="r-promo" data-b="rec.promo"${r.promo ? ' checked' : ''}>Autoriza recibir promociones por WhatsApp</label></div>
          <label>Motivo del ingreso<textarea id="r-motivo" data-k="rec.motivo" rows="3" required>${esc(r.motivo)}</textarea></label>${c('entrega', 'Entrega prometida', 'type="date" required')}</div>
        <div class="bloque"><h3>Servicios solicitados</h3>${chk(SERVICIOS.map(s => [s.id, s.n]), 'servicios')}</div>
        <div class="bloque"><h3>Lo que trae el vehículo</h3>${chk(INVENTARIO.map(i => [i, i]), 'inventario')}<label>Golpes y rayones visibles<textarea id="r-golpes" data-k="rec.golpes" rows="2">${esc(r.golpes)}</textarea></label></div>
        <div class="todo"><button class="btn azul">Abrir orden de trabajo</button></div></form>`;
    },

    cotizador() {
      if (e.cotAbierta) return editorCot();
      const l = A.lista('cotizaciones').sort((a, b) => b.numero - a.numero);
      return `<div class="entre"><h2>Cotizaciones</h2><button class="btn azul" data-a="cot-nueva">Nueva cotización</button></div>${l.length ? listaCots(l) : '<div class="vacio"><p>Aún no hay cotizaciones.</p></div>'}`;
    },

    vehiculos() {
      if (e.carro && A.uno('vehiculos', e.carro)) return hojaDeVida(A.uno('vehiculos', e.carro));
      const b = e.buscar.toLowerCase(), l = A.lista('vehiculos').filter(v => [v.placa, v.marca, v.linea, v.cliente].join(' ').toLowerCase().includes(b)).sort((a, z) => a.placa < z.placa ? -1 : 1);
      return `<h2>Hojas de vida</h2><input id="buscar" data-k="buscar" data-r="1" value="${esc(e.buscar)}" placeholder="Buscar por placa, cliente o vehículo" aria-label="Buscar">
        <div class="autos">${l.map(v => { const n = A.lista('ordenes').filter(o => o.placa === v.placa).length; return `<button class="auto" data-a="carro" data-v="${esc(v.id)}"><span>${placa(v.placa)}</span><b>${esc(v.marca)} ${esc(v.linea)} ${esc(v.anio)}</b><span>${esc(v.cliente)}</span><span class="nota">${n} ${n === 1 ? 'ingreso' : 'ingresos'} · ${num(v.km).toLocaleString('es-CO')} km</span></button>`; }).join('') || '<p>No hay vehículos que mostrar.</p>'}</div>`;
    },

    finanzas() {
      const mv = A.lista('movimientos'), sum = (l, t) => l.filter(m => m.tipo === t).reduce((s, m) => s + num(m.valor), 0);
      const mes = mv.filter(m => m.fecha.startsWith(e.mes)).sort((a, b) => a.fecha < b.fecha ? 1 : -1), i = sum(mes, 'ingreso'), g = sum(mes, 'gasto');
      const cobrar = A.lista('ordenes').map(o => ({ o, s: aprobado(o.id) - pagado(o.id) })).filter(x => x.s > 0);
      const [a, m] = e.mes.split('-').map(Number), meses = [5, 4, 3, 2, 1, 0].map(k => { const d = new Date(a, m - 1 - k, 1), id = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), l = mv.filter(x => x.fecha.startsWith(id)); return { t: d.toLocaleDateString('es-CO', { month: 'short', year: '2-digit' }), i: sum(l, 'ingreso'), g: sum(l, 'gasto') }; });
      const max = Math.max(1, ...meses.flatMap(x => [x.i, x.g])), v = e.mov;
      const cat = CATEGORIAS.gasto.map(c => [c, mes.filter(x => x.tipo === 'gasto' && x.categoria === c).reduce((s, x) => s + num(x.valor), 0)]).filter(c => c[1]).sort((x, y) => y[1] - x[1]);
      return `<div class="entre"><h2>Finanzas</h2><label>Mes<input type="month" id="mes" data-k="mes" data-r="1" value="${esc(e.mes)}"></label></div>
        <div class="cifras"><div>Ingresos<b>${plata(i)}</b></div><div>Gastos<b>${plata(g)}</b></div><div>Resultado<b style="color:${i - g < 0 ? 'var(--rojo)' : 'var(--verde)'}">${i - g < 0 ? '−' : ''}${plata(Math.abs(i - g))}</b></div><div>Por cobrar (todo)<b>${plata(cobrar.reduce((s, x) => s + x.s, 0))}</b></div></div>
        <div class="cols"><div class="bloque"><h3>Últimos seis meses</h3><div class="barras">${meses.map(x => `<div><b>${x.t}</b><div class="b"><span><i style="width:${x.i / max * 42}%"></i>${plata(x.i)} ingresos</span><span class="g"><i style="width:${x.g / max * 42}%"></i>${plata(x.g)} gastos</span></div></div>`).join('')}</div></div>
        <form class="bloque" data-f="mov"><h3>Registrar movimiento</h3><div class="campos">
          <label>Tipo<select id="m-tipo" data-k="mov.tipo" data-r="1">${opciones([['ingreso', 'Ingreso'], ['gasto', 'Gasto']], v.tipo)}</select></label><label>Categoría<select id="m-cat" data-k="mov.categoria">${opciones(CATEGORIAS[v.tipo], v.categoria)}</select></label>
          <label>Valor<input id="m-valor" data-k="mov.valor" inputmode="numeric" required value="${esc(v.valor)}"></label><label>Fecha<input id="m-fecha" type="date" required data-k="mov.fecha" value="${esc(v.fecha)}"></label>
          <label class="todo">Concepto<input id="m-con" data-k="mov.concepto" required value="${esc(v.concepto)}"></label>
          <label>Medio<select id="m-medio" data-k="mov.medio">${opciones(['Efectivo', 'Transferencia', 'Tarjeta'], v.medio)}</select></label><label>Orden<select id="m-orden" data-k="mov.ordenId">${opciones([['', 'Ninguna'], ...A.lista('ordenes').sort((x, y) => y.numero - x.numero).map(o => [o.id, `${o.numero} · ${o.placa}`])], v.ordenId)}</select></label></div><div><button class="btn azul">Guardar movimiento</button></div></form>
        <div class="bloque"><h3>Por cobrar</h3><ul class="lista">${cobrar.map(x => `<li><div>${placa(x.o.placa)} Orden ${x.o.numero}</div><b>${plata(x.s)}</b><button class="btn chico" data-a="cobrar" data-v="${esc(x.o.id)}">Registrar pago</button></li>`).join('') || '<li>No hay saldos pendientes.</li>'}</ul></div>
        <div class="bloque"><h3>En qué se fue la plata este mes</h3><ul class="lista">${cat.map(c => `<li><div>${c[0]}</div><b>${plata(c[1])}</b></li>`).join('') || '<li>Sin gastos este mes.</li>'}</ul></div></div>
        <div class="bloque"><h3>Movimientos del mes</h3><ul class="lista">${mes.map(x => `<li><div><b>${esc(x.concepto)}</b><br><span class="nota">${dia(x.fecha)} · ${esc(x.categoria)} · ${esc(x.medio)}</span></div><b style="color:${x.tipo === 'gasto' ? 'var(--rojo)' : 'var(--verde)'}">${x.tipo === 'gasto' ? '−' : '+'}${plata(x.valor)}</b>${borrar('movimientos', x.id)}</li>`).join('') || '<li>Sin movimientos este mes.</li>'}</ul></div>`;
    },

    clientes() {
      const p = e.pro, os = A.lista('ordenes'), ult = v => os.filter(o => o.placa === v.placa).reduce((m, o) => o.ingreso > m ? o.ingreso : m, ''), F = [['todos', 'Todos'], ['meses', 'Sin venir hace 3 meses'], ['aceite', 'Cambio de aceite'], ['frenos', 'Frenos y suspensión']];
      const l = A.lista('vehiculos').map(v => ({ v, u: ult(v) })).filter(({ v, u }) => p.filtro === 'todos' || (p.filtro === 'meses' ? !u || u < fecha(-90) : os.some(o => o.placa === v.placa && o.trabajos.some(t => (p.filtro === 'aceite' ? ['lubricacion'] : ['frenos', 'suspension']).includes(t.servicio))))).sort((a, b) => a.v.cliente < b.v.cliente ? -1 : 1);
      const msj = v => p.texto.replace(/\{nombre\}/g, (v.cliente || '').split(' ')[0]).replace(/\{vehiculo\}/g, `${v.marca} ${v.linea}`.trim()), si = l.filter(x => x.v.promo).length;
      return `<h2>Clientes y promociones</h2><div class="cols"><div class="bloque"><h3>Mensaje</h3><div class="fila">${PROMOS.map((q, i) => `<button class="btn chico" data-a="promo" data-v="${i}">${q[0]}</button>`).join('')}</div><textarea id="pr-t" data-k="pro.texto" data-r="1" rows="5" aria-label="Mensaje de la promoción">${esc(p.texto)}</textarea><p class="nota">{nombre} y {vehiculo} se cambian solos por los de cada cliente. WhatsApp abre el mensaje listo y tú lo envías.</p></div>
        <div class="bloque"><h3>${si} de ${l.length} autorizaron recibir promociones</h3><div class="filtros">${F.map(([k, t]) => `<button data-a="pfiltro" data-v="${k}" aria-pressed="${p.filtro === k}">${t}</button>`).join('')}</div><ul class="lista">${l.map(({ v, u }) => `<li><div><b>${esc(v.cliente)}</b> ${placa(v.placa)}<br><span class="nota">${esc(v.marca)} ${esc(v.linea)} · ${u ? 'última visita ' + dia(u) : 'sin visitas'}${v.promoFecha ? ' · promoción enviada ' + dia(v.promoFecha) : ''}</span></div>${v.promo ? `<a class="btn chico azul" target="_blank" rel="noopener" data-a="promo-enviar" data-v="${esc(v.id)}" href="${esc(wa(v.tel, msj(v)))}">Enviar por WhatsApp</a>` : '<span class="nota">No ha autorizado</span>'}</li>`).join('') || '<li>Ningún cliente en este grupo.</li>'}</ul></div></div>`;
    },

    inventario() {
      const l = Productos.lista(true), np = e.prod;
      return `<h2>Tienda</h2><p>Los productos sin precio salen en la página como “Precio por WhatsApp”.</p>${CATEGORIAS_TIENDA.map(c => `<div class="bloque"><h3>${c}</h3><ul class="lista inv">${l.filter(p => p.cat === c).map(p => `<li><div><b>${esc(p.n)}</b><br><span class="nota">${esc(p.d)}</span></div><label>Precio<input id="p-${esc(p.id)}-p" data-pr="${esc(p.id)}" data-c="precio" inputmode="numeric" value="${esc(p.precio || '')}"></label><label>Existencias<input id="p-${esc(p.id)}-e" data-pr="${esc(p.id)}" data-c="existencias" inputmode="numeric" value="${esc(p.existencias)}"></label><div class="checks"><label><input type="checkbox" id="p-${esc(p.id)}-v" data-pr="${esc(p.id)}" data-c="oculto"${p.oculto ? '' : ' checked'}>Visible</label></div></li>`).join('')}</ul></div>`).join('')}
        <form class="bloque" data-f="producto"><h3>Agregar producto</h3><div class="campos"><label class="todo">Nombre<input id="np-n" data-k="prod.n" required value="${esc(np.n)}"></label><label class="todo">Descripción<input id="np-d" data-k="prod.d" value="${esc(np.d)}"></label><label>Categoría<select id="np-c" data-k="prod.cat">${opciones(CATEGORIAS_TIENDA, np.cat)}</select></label><label>Precio<input id="np-p" data-k="prod.precio" inputmode="numeric" value="${esc(np.precio)}"></label><label>Existencias<input id="np-e" data-k="prod.existencias" inputmode="numeric" value="${esc(np.existencias)}"></label></div><div><button class="btn azul">Agregar a la tienda</button></div></form>`;
    },

    datos() {
      const T = { vehiculos: 'Vehículos', ordenes: 'Órdenes', cotizaciones: 'Cotizaciones', movimientos: 'Movimientos', productos: 'Productos' }, f = filas(e.tabla), hay = COLECCIONES.some(c => A.lista(c).some(esEjemplo));
      return `<h2>Base de datos</h2><div class="filtros">${COLECCIONES.map(c => `<button data-a="tabla" data-v="${c}" aria-pressed="${e.tabla === c}">${T[c]} ${A.lista(c).length}</button>`).join('')}</div>
        <div class="fila"><button class="btn chico" data-a="csv">Descargar tabla (CSV)</button><button class="btn chico" data-a="respaldo">Descargar respaldo completo</button><label class="btn chico">Restaurar respaldo<input type="file" id="subir" accept=".json,application/json" hidden></label>${hay ? '<button class="btn chico rojo" data-a="quitar-ej">Quitar ejemplos</button>' : ''}</div>
        <div class="scroll"><table><thead><tr>${f.cab.map(c => `<th>${c}</th>`).join('')}<th></th></tr></thead><tbody>${f.filas.map(r => `<tr>${r.v.map(x => `<td>${esc(x)}</td>`).join('')}<td>${borrar(e.tabla, r.id)}</td></tr>`).join('') || '<tr><td>Sin registros.</td></tr>'}</tbody></table></div>
        ${e.tabla === 'vehiculos' || e.tabla === 'ordenes' ? '<p class="nota">Borrar aquí quita solo ese registro. Las cotizaciones y pagos relacionados se conservan.</p>' : ''}`;
    }
  };
  const esEjemplo = d => String(d.id).startsWith('ej-') || /^EJM\d/.test(d.id);
  const borrar = (c, id) => confirmar === c + id ? `<button class="btn chico rojo" data-a="borrar" data-c="${c}" data-v="${esc(id)}">Confirmar borrado</button>` : `<button class="btn chico" data-a="pre-borrar" data-c="${c}" data-v="${esc(id)}">Borrar</button>`;

  function filas(c) {
    const l = A.lista(c);
    if (c === 'vehiculos') return { cab: ['Placa', 'Marca', 'Línea', 'Año', 'Km', 'Cliente', 'Celular'], filas: l.map(v => ({ id: v.id, v: [v.placa, v.marca, v.linea, v.anio, v.km, v.cliente, v.tel] })) };
    if (c === 'ordenes') return { cab: ['Orden', 'Placa', 'Motivo', 'Estado', 'Ingreso', 'Entrega'], filas: l.sort((a, b) => b.numero - a.numero).map(o => ({ id: o.id, v: [o.numero, o.placa, o.motivo, ESTADOS[o.estado], o.ingreso, o.entrega] })) };
    if (c === 'cotizaciones') return { cab: ['Número', 'Placa', 'Estado', 'Fecha', 'Total'], filas: l.sort((a, b) => b.numero - a.numero).map(q => ({ id: q.id, v: [q.numero, q.placa, q.estado, q.fecha, totales(q).total] })) };
    if (c === 'productos') return { cab: ['Producto', 'Categoría', 'Precio', 'Existencias'], filas: l.map(p => ({ id: p.id, v: [p.n, p.cat, p.precio, p.existencias] })) };
    return { cab: ['Fecha', 'Tipo', 'Categoría', 'Concepto', 'Valor', 'Medio'], filas: l.sort((a, b) => a.fecha < b.fecha ? 1 : -1).map(m => ({ id: m.id, v: [m.fecha, m.tipo, m.categoria, m.concepto, m.valor, m.medio] })) };
  }

  const listaCots = l => `<ul class="lista">${l.map(c => `<li><div>${c.placa ? placa(c.placa) : ''} <b>Cotización ${c.numero}</b><br><span class="nota">${dia(c.fecha)} · ${esc(c.estado)}</span></div><b>${plata(totales(c).total)}</b><button class="btn chico" data-a="cot-abrir" data-v="${esc(c.id)}">Abrir</button></li>`).join('')}</ul>`;

  function detalle(o) {
    const v = carro(o.placa), total = aprobado(o.id), pago = pagado(o.id), falta = total - pago, s = e.esc;
    const seg = o.codigo ? `\nMira el avance en la página, en Mi carro, con tu placa y el código ${o.codigo}.` : ''; const txt = `Hola ${v.cliente || ''}, te escribimos de CarVegas. Tu ${v.marca} ${v.linea} (${o.placa}) está en: ${ESTADOS[o.estado]}.` + (o.trabajos.length ? '\n' + o.trabajos.map(t => `- ${t.detalle || serv(t.servicio)}: ${{ pendiente: 'pendiente', proceso: 'en proceso', listo: 'listo' }[t.estado]}`).join('\n') : '') + (o.estado < 5 ? `\nEntrega prevista: ${dia(o.entrega)}.` : '') + seg;
    return `<div><button class="btn chico" data-a="volver">Volver al taller</button></div>
      <div class="entre"><div class="fila">${placa(o.placa, 'grande')}<div><h2>${esc(v.marca)} ${esc(v.linea)} ${esc(v.anio || '')}</h2><p class="nota">Orden ${o.numero} · ${esc(v.cliente)}${v.tel ? ' · ' + esc(v.tel) : ''}${o.codigo ? ' · Código del cliente ' + esc(o.codigo) : ''}</p></div></div>
        <a class="btn amarillo" target="_blank" rel="noopener" href="${esc(wa(v.tel, txt))}">Avisar al cliente</a></div>
      <div class="pasos" role="group" aria-label="Estado">${ESTADOS.map((t, i) => `<button data-a="estado" data-v="${i}" class="${i < o.estado ? 'hecho' : ''}"${i === o.estado ? ' aria-current="step"' : ''}>${t}</button>`).join('')}</div>
      <div class="cols">
      <div class="bloque"><div class="entre"><h3>Trabajos</h3><b>${avance(o)}%</b></div><span class="avance"><i style="width:${avance(o)}%"></i></span>
        <ul class="lista tr">${o.trabajos.map(t => `<li><div><b>${esc(t.detalle || serv(t.servicio))}</b><br><span class="nota">${esc(serv(t.servicio))}</span></div><select id="t-${esc(t.id)}" data-t="${esc(t.id)}" style="width:auto" aria-label="Estado de ${esc(t.detalle)}">${opciones([['pendiente', 'Pendiente'], ['proceso', 'En proceso'], ['listo', 'Listo']], t.estado)}</select><button class="quitar" data-a="quitar-t" data-v="${esc(t.id)}" aria-label="Quitar trabajo">×</button></li>`).join('') || '<li>Agrega el primer trabajo.</li>'}</ul>
        <form data-f="tarea" class="campos"><label>Servicio<select id="ta-s" data-k="tarea.servicio">${opciones(SERVICIOS.map(x => [x.id, x.n]), e.tarea.servicio)}</select></label><label>Qué hay que hacer<input id="ta-d" data-k="tarea.detalle" required value="${esc(e.tarea.detalle)}"></label><div class="todo"><button class="btn">Agregar trabajo</button></div></form></div>
      <div class="bloque"><h3>Ingreso</h3><p>${esc(o.motivo)}</p><p class="nota">Recibido ${dia(o.ingreso)} con ${num(o.km).toLocaleString('es-CO')} km y tanque en ${esc(o.gasolina)}.<br>Trae: ${esc(o.inventario.join(', ') || 'nada registrado')}.${o.golpes ? '<br>Golpes: ' + esc(o.golpes) : ''}</p>
        <label>Entrega prometida<input type="date" id="o-entrega" data-o="entrega" value="${esc(o.entrega)}"></label></div>
      <div class="bloque"><h3>Escáner OBD2</h3>${o.escaneos.map(x => `<div><b>${dia(x.fecha)}</b>${[x.rpm && x.rpm + ' rpm', x.temp && x.temp + ' °C', x.volt && x.volt + ' V'].filter(Boolean).map(k => ' · ' + esc(k)).join('')}<ul class="lista">${x.codigos.map(c => `<li><div><span class="codigo">${esc(c)}</span><br>${esc(describirCodigo(c))}</div></li>`).join('') || '<li>Sin códigos de falla.</li>'}</ul>${x.nota ? `<p class="nota">${esc(x.nota)}</p>` : ''}</div>`).join('')}
        <form data-f="escaneo" class="campos"><label class="todo">Resultado del escáner<textarea id="es-t" data-k="esc.texto" rows="3" placeholder="Pega lo que entrega el escáner: P0123, P0223, o la respuesta cruda 43 01 23 02 23">${esc(s.texto)}</textarea></label><p class="todo nota" id="es-ley"></p>
        <label>RPM<input id="es-r" data-k="esc.rpm" inputmode="numeric" value="${esc(s.rpm)}"></label><label>Motor °C<input id="es-m" data-k="esc.temp" inputmode="numeric" value="${esc(s.temp)}"></label><label>Voltaje<input id="es-v" data-k="esc.volt" inputmode="decimal" value="${esc(s.volt)}"></label><label class="todo">Nota<input id="es-n" data-k="esc.nota" value="${esc(s.nota)}"></label><div class="todo"><button class="btn">Guardar escaneo</button></div></form></div>
      <div class="bloque"><div class="entre"><h3>Cotización y pago</h3><button class="btn chico" data-a="cot-nueva" data-v="${esc(o.id)}">Cotizar</button></div>${cotsDe(o.id).length ? listaCots(cotsDe(o.id)) : '<p>Esta orden aún no tiene cotización.</p>'}
        ${total ? `<div class="totales"><div><span>Aprobado</span><span>${plata(total)}</span></div><div><span>Pagado</span><span>${plata(pago)}</span></div><div class="gran"><span>Saldo</span><span>${plata(Math.max(0, falta))}</span></div></div>` : ''}${falta > 0 && puede('finanzas') ? `<div><button class="btn" data-a="cobrar" data-v="${esc(o.id)}">Registrar pago</button></div>` : ''}</div>
      <div class="bloque"><h3>Bitácora</h3><form data-f="bitacora" class="fila"><input id="bit" data-k="bit" style="flex:1 1 180px" value="${esc(e.bit)}" required aria-label="Nueva nota" placeholder="Qué pasó hoy con el vehículo"><button class="btn">Anotar</button></form><ul class="lista">${o.bitacora.slice().reverse().map(b => `<li><div>${esc(b.texto)}</div><span class="nota">${dia(b.fecha)}</span></li>`).join('')}</ul></div></div>`;
  }

  const lineasTotal = c => { const t = totales(c); return `<div><span>Repuestos</span><span>${plata(t.rep)}</span></div><div><span>Mano de obra</span><span>${plata(t.mano)}</span></div>${num(c.descuento) ? `<div><span>Descuento</span><span>−${plata(num(c.descuento))}</span></div>` : ''}<div><span>IVA ${num(c.iva)}%</span><span>${plata(t.iva)}</span></div><div class="gran"><span>Total</span><span>${plata(t.total)}</span></div>`; };
  const textoCot = c => { const t = totales(c), v = carro(c.placa); return [`Cotización ${c.numero || ''} · CarVegas`, c.placa && `${v.marca} ${v.linea} ${c.placa}`.trim(), '', ...c.repuestos.filter(r => r.desc).map(r => `${r.cant} x ${r.desc}: ${plata(num(r.cant) * num(r.precio))}`), ...c.mano.filter(r => r.desc).map(r => `Mano de obra, ${r.desc}: ${plata(num(r.valor))}`), '', num(c.descuento) && 'Descuento: -' + plata(num(c.descuento)), `IVA ${num(c.iva)}%: ${plata(t.iva)}`, `Total: ${plata(t.total)}`, c.nota].filter(x => x !== false && x !== 0 && x !== undefined).join('\n'); };

  function editorCot() {
    const c = e.cot, ords = A.lista('ordenes').filter(o => o.estado < 6 || o.id === c.ordenId).sort((a, b) => b.numero - a.numero);
    return `<div><button class="btn chico" data-a="cot-cerrar">Volver a cotizaciones</button></div><div class="entre"><h2>${c.numero ? 'Cotización ' + c.numero : 'Nueva cotización'}</h2><b class="estado">${esc(c.estado)}</b></div>
      <label>Vehículo en el taller<select id="q-o" data-k="cot.ordenId">${opciones([['', 'Sin orden: cotización rápida'], ...ords.map(o => { const v = carro(o.placa); return [o.id, `${o.placa} · ${v.marca} ${v.linea} · orden ${o.numero}`]; })], c.ordenId)}</select></label>
      <datalist id="l-prod">${Productos.lista(true).map(p => `<option value="${esc(p.n)}">`).join('')}</datalist><div class="cols"><div class="bloque"><h3>Repuestos</h3>${c.repuestos.map((r, i) => `<div class="item"><label>Repuesto<input id="qr${i}d" data-k="cot.repuestos.${i}.desc" value="${esc(r.desc)}" list="l-prod"></label><label>Cant.<input id="qr${i}c" inputmode="numeric" data-k="cot.repuestos.${i}.cant" value="${esc(r.cant)}"></label><label>Costo<input id="qr${i}k" inputmode="numeric" data-k="cot.repuestos.${i}.costo" value="${esc(r.costo || '')}"></label><label>Precio<input id="qr${i}p" inputmode="numeric" data-k="cot.repuestos.${i}.precio" value="${esc(r.precio || '')}"></label><button type="button" class="quitar" data-a="linea-menos" data-c="repuestos" data-v="${i}" aria-label="Quitar repuesto">×</button></div>`).join('')}<div><button class="btn chico" data-a="linea-mas" data-c="repuestos">Agregar repuesto</button></div></div>
      <div class="bloque"><h3>Mano de obra</h3>${c.mano.map((r, i) => `<div class="item mo"><label>Trabajo<input id="qm${i}d" data-k="cot.mano.${i}.desc" value="${esc(r.desc)}"></label><label>Valor<input id="qm${i}v" inputmode="numeric" data-k="cot.mano.${i}.valor" value="${esc(r.valor || '')}"></label><button type="button" class="quitar" data-a="linea-menos" data-c="mano" data-v="${i}" aria-label="Quitar trabajo">×</button></div>`).join('')}<div><button class="btn chico" data-a="linea-mas" data-c="mano">Agregar trabajo</button></div></div>
      <div class="bloque"><h3>Ajustes</h3><div class="campos"><label>Descuento<input id="q-d" inputmode="numeric" data-k="cot.descuento" value="${esc(c.descuento || '')}"></label><label>IVA %<input id="q-i" inputmode="numeric" data-k="cot.iva" value="${esc(c.iva)}"></label><label class="todo">Nota para el cliente<input id="q-n" data-k="cot.nota" value="${esc(c.nota)}"></label></div></div>
      <div class="bloque"><div class="totales" id="totales">${lineasTotal(c)}</div>${puede('finanzas') ? `<p class="nota" id="margen">Ganancia estimada antes de IVA: ${plata(totales(c).margen)}. El cliente no la ve, ni el costo.</p>` : '<p class="nota">El costo es interno: no sale en el mensaje al cliente.</p>'}
        <div class="fila"><button class="btn azul" data-a="cot-guardar">Guardar</button>${c.id ? `<a class="btn amarillo" id="q-wa" target="_blank" rel="noopener" data-a="cot-enviar" href="${esc(wa(carro(c.placa).tel, textoCot(c)))}">Enviar por WhatsApp</a>${c.estado !== 'aprobada' ? '<button class="btn" data-a="cot-aprobar">Cliente aprobó</button>' : ''}${c.estado !== 'rechazada' ? '<button class="btn" data-a="cot-rechazar">Rechazó</button>' : ''}` : ''}</div></div></div>`;
  }

  function hojaDeVida(v) {
    const os = A.lista('ordenes').filter(o => o.placa === v.placa).sort((a, b) => a.ingreso < b.ingreso ? 1 : -1), inv = os.reduce((s, o) => s + pagado(o.id), 0), cods = [...new Set(os.flatMap(o => o.escaneos.flatMap(x => x.codigos)))], f = e.ficha || v;
    const c = (k, t) => `<label>${t}<input id="f-${k}" data-k="ficha.${k}" value="${esc(f[k])}"></label>`;
    return `<div><button class="btn chico" data-a="volver-v">Volver a hojas de vida</button></div><div class="fila">${placa(v.placa, 'grande')}<div><h2>${esc(v.marca)} ${esc(v.linea)} ${esc(v.anio)}</h2><p class="nota">${esc(v.cliente)}${v.tel ? ' · ' + esc(v.tel) : ''}</p></div></div>
      <div class="cifras"><div>Ingresos al taller<b>${os.length}</b></div><div>Kilometraje<b>${num(v.km).toLocaleString('es-CO')}</b></div><div>Pagado en total<b>${plata(inv)}</b></div><div>Códigos OBD2 vistos<b>${cods.length}</b></div></div>
      <div class="cols"><div class="bloque"><h3>Historial</h3><ul class="lista">${os.map(o => `<li><div><b>${dia(o.ingreso)} · ${esc(o.motivo)}</b><br><span class="nota">${num(o.km).toLocaleString('es-CO')} km · ${ESTADOS[o.estado]}<br>${esc(o.trabajos.map(t => t.detalle || serv(t.servicio)).join(', '))}</span>${o.escaneos.some(x => x.codigos.length) ? `<br><span class="codigo">${esc(o.escaneos.flatMap(x => x.codigos).join(' · '))}</span>` : ''}</div><button class="btn chico" data-a="abrir" data-v="${esc(o.id)}">Ver orden</button></li>`).join('') || '<li>Sin ingresos todavía.</li>'}</ul></div>
      <form class="bloque" data-f="ficha"><h3>Datos del vehículo</h3><div class="campos">${c('marca', 'Marca')}${c('linea', 'Línea')}${c('anio', 'Año')}${c('color', 'Color')}${c('km', 'Kilometraje')}${c('combustible', 'Combustible')}${c('cliente', 'Cliente')}${c('tel', 'Celular')}<div class="todo checks"><label><input type="checkbox" id="f-promo" data-b="ficha.promo"${f.promo ? ' checked' : ''}>Autoriza promociones por WhatsApp</label></div><label class="todo">Notas<textarea id="f-notas" data-k="ficha.notas" rows="3">${esc(f.notas)}</textarea></label></div><div><button class="btn azul">Guardar cambios</button></div></form></div>`;
  }

  /* ---------- pintar ---------- */
  function pintar() {
    if (document.getElementById('panel').hidden) return;
    const f = document.activeElement, id = f && app.contains(f) ? f.id : '', pos = id && f.selectionStart;
    const v = e.vista;
    aviso.hidden = true; aviso.className = 'aviso';
    if (A.error || mensaje || A.modo === 'local') { aviso.hidden = false; aviso.textContent = A.error || mensaje || 'Los datos se guardan solo en este navegador.'; if (A.error) aviso.classList.add('malo'); }
    if (v !== 'ingreso' && A.modo === 'cargando') { app.innerHTML = '<p>Abriendo la base de datos…</p>'; return; }
    if (v !== 'ingreso' && A.modo === 'error') { app.innerHTML = '<h2>No se pueden mostrar los datos</h2>'; return; }
    app.innerHTML = vistas[v]();
    if (id) { const n = document.getElementById(id); if (n) { n.focus({ preventScroll: true }); try { if (typeof pos === 'number') n.setSelectionRange(pos, pos); } catch (x) {} } }
    const paso = app.querySelector('.pasos [aria-current]'); if (paso) paso.parentElement.scrollLeft = paso.offsetLeft - paso.parentElement.offsetLeft - 60;
    pendiente = false;
  }
  const editando = () => { const f = document.activeElement; return f && app.contains(f) && /INPUT|TEXTAREA|SELECT/.test(f.tagName) && f.type !== 'checkbox'; };
  A.alCambiar = () => { if (editando() && A.modo !== 'error') { pendiente = true; if (A.error) { aviso.hidden = false; aviso.className = 'aviso malo'; aviso.textContent = A.error; } } else pintar(); };
  app.addEventListener('focusout', () => setTimeout(() => { if (pendiente && !editando()) pintar(); }, 250));
  const decir = t => { mensaje = t; clearTimeout(decir.t); decir.t = setTimeout(() => { mensaje = ''; if (!A.error) { if (A.modo === 'local') aviso.textContent = 'Los datos se guardan solo en este navegador.'; else aviso.hidden = true; } }, 5000); };
  const poner = (ruta, valor) => { const k = ruta.split('.'), u = k.pop(); let o = e; for (const p of k) o = o[p]; o[u] = valor; };

  /* ---------- eventos ---------- */
  app.addEventListener('input', ev => {
    const t = ev.target, k = t.dataset.k;
    if (t.dataset.l) { const l = e.rec[t.dataset.l.split('.')[1]], i = l.indexOf(t.value); t.checked ? i < 0 && l.push(t.value) : i >= 0 && l.splice(i, 1); return; }
    if (t.dataset.b) { if (t.dataset.b.startsWith('ficha.') && !e.ficha) e.ficha = copia(A.uno('vehiculos', e.carro)); poner(t.dataset.b, t.checked); return; }
    if (!k) return;
    if (k.startsWith('ficha.') && !e.ficha) e.ficha = copia(A.uno('vehiculos', e.carro));
    let val = t.value;
    if (k === 'rec.placa') { val = val.toUpperCase().replace(/[^A-Z0-9]/g, ''); t.value = val; }
    if (k === 'mes' && !val) return;
    poner(k, val);
    if (k === 'rec.placa') {
      const v = A.uno('vehiculos', val);
      if (v) { for (const c of ['marca', 'linea', 'anio', 'color', 'combustible', 'cliente', 'tel']) e.rec[c] = v[c] || ''; e.rec.promo = !!v.promo; pintar(); document.getElementById('r-aviso').textContent = `Ya conocemos este vehículo. Último kilometraje: ${num(v.km).toLocaleString('es-CO')}.`; }
    }
    const rep = k.match(/^cot\.repuestos\.(\d+)\.desc$/); if (rep) { const p = Productos.porNombre(val); if (p && +p.precio) { e.cot.repuestos[rep[1]].precio = +p.precio; const c = document.getElementById(`qr${rep[1]}p`); if (c) c.value = p.precio; } }
    if (k === 'cot.ordenId') e.cot.placa = A.uno('ordenes', val)?.placa || '';
    if (k === 'mov.tipo') e.mov.categoria = CATEGORIAS[val][0];
    if (k === 'esc.texto') { const c = leerCodigos(val); document.getElementById('es-ley').textContent = c.length ? 'Códigos leídos: ' + c.join(', ') : val.trim() ? 'No encontré códigos en este texto.' : ''; }
    if (k.startsWith('cot.')) { document.getElementById('totales').innerHTML = lineasTotal(e.cot); const m = document.getElementById('margen'); if (m) m.textContent = `Ganancia estimada antes de IVA: ${plata(totales(e.cot).margen)}. El cliente no la ve, ni el costo.`; const w = document.getElementById('q-wa'); if (w) w.href = wa(carro(e.cot.placa).tel, textoCot(e.cot)); }
    if (t.dataset.r) pintar();
  });

  app.addEventListener('change', ev => {
    const t = ev.target;
    if (t.dataset.t) { const o = copia(A.uno('ordenes', e.orden)), w = o.trabajos.find(x => x.id === t.dataset.t); w.estado = t.value; if (t.value !== 'pendiente') anotar(o, `${w.detalle || serv(w.servicio)}: ${t.value === 'listo' ? 'terminado' : 'en proceso'}`); A.guardar('ordenes', o); t.blur(); pintar(); }
    if (t.dataset.pr) { const p = Productos.lista(true).find(x => x.id === t.dataset.pr); if (p) { const d = { id: p.id, n: p.n, d: p.d, cat: p.cat, precio: num(p.precio), existencias: p.existencias ?? '', oculto: !!p.oculto }; d[t.dataset.c] = t.dataset.c === 'oculto' ? !t.checked : t.dataset.c === 'precio' ? Math.max(0, num(t.value)) : t.value.trim() === '' ? '' : Math.max(0, num(t.value)); A.guardar('productos', d); } }
    if (t.dataset.o && t.value) { const o = copia(A.uno('ordenes', e.orden)); o[t.dataset.o] = t.value; anotar(o, 'Nueva fecha de entrega: ' + dia(t.value)); A.guardar('ordenes', o); }
    if (t.id === 'subir' && t.files[0]) t.files[0].text().then(x => {
      let d; try { d = JSON.parse(x); } catch (z) { d = null; }
      if (!d || !COLECCIONES.filter(c => c !== 'productos').every(c => d[c] && typeof d[c] === 'object')) { decir('Ese archivo no es un respaldo de CarVegas.'); return pintar(); }
      let n = 0; COLECCIONES.forEach(c => Object.values(d[c] || {}).forEach(r => { if (r && typeof r.id === 'string' && /^[\w-]+$/.test(r.id)) { A.guardar(c, r); n++; } })); decir(`Respaldo restaurado: ${n} registros.`); pintar();
    });
  });

  app.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target.dataset.f; document.activeElement.blur();
    if (f === 'recibir') {
      const r = e.rec, ant = A.uno('vehiculos', r.placa);
      const abierta = A.lista('ordenes').find(o => o.placa === r.placa && o.estado < 6);
      if (abierta) { decir(`${r.placa} ya está en el taller con la orden ${abierta.numero}. Entrégala antes de abrir otra.`); return pintar(), scrollTo(0, 0); }
      const v = { ...(ant || { id: r.placa, creado: fecha(), notas: '' }) }; for (const c of ['placa', 'marca', 'linea', 'anio', 'color', 'combustible', 'cliente', 'tel']) v[c] = r[c].trim(); v.promo = !!r.promo; v.km = num(r.km) || (ant ? ant.km : 0);
      const o = { id: nid('o'), codigo: String(1000 + Math.floor(Math.random() * 9000)), numero: A.siguiente('ordenes'), placa: r.placa, motivo: r.motivo.trim(), estado: 0, ingreso: fecha(), entrega: r.entrega, salida: '', km: v.km, gasolina: r.gasolina, inventario: r.inventario, golpes: r.golpes.trim(), trabajos: r.servicios.map(s => ({ id: nid('t'), servicio: s, detalle: serv(s), estado: 'pendiente' })), escaneos: [], bitacora: [{ fecha: fecha(), texto: 'Vehículo recibido' }] };
      A.guardar('vehiculos', v); A.guardar('ordenes', o); e.rec = recVacia(); e.orden = o.id; decir(`Orden ${o.numero} abierta.`); location.hash = 'taller'; return;
    }
    if (f === 'producto') { const p = e.prod; A.guardar('productos', { id: nid('p'), n: p.n.trim(), d: p.d.trim(), cat: p.cat, precio: Math.max(0, num(p.precio)), existencias: String(p.existencias).trim() === '' ? '' : Math.max(0, num(p.existencias)), oculto: false }); e.prod = prodVacio(); decir('Producto agregado a la tienda.'); }
    if (f === 'ficha') { if (e.ficha) { e.ficha.km = num(e.ficha.km); A.guardar('vehiculos', e.ficha); e.ficha = null; } decir('Hoja de vida actualizada.'); }
    if (f === 'mov') { if (num(e.mov.valor) <= 0) { decir('Escribe un valor mayor que cero.'); return pintar(); } A.guardar('movimientos', { ...e.mov, id: nid('m'), valor: num(e.mov.valor) }); e.mes = e.mov.fecha.slice(0, 7); e.mov = movVacio(); decir('Movimiento guardado.'); }
    if (['tarea', 'escaneo', 'bitacora'].includes(f)) {
      const o = copia(A.uno('ordenes', e.orden));
      if (f === 'tarea') { o.trabajos.push({ id: nid('t'), servicio: e.tarea.servicio, detalle: e.tarea.detalle.trim(), estado: 'pendiente' }); e.tarea.detalle = ''; }
      if (f === 'bitacora') { anotar(o, e.bit.trim()); e.bit = ''; }
      if (f === 'escaneo') { const s = e.esc, c = leerCodigos(s.texto); if (s.texto.trim() && !c.length && !s.nota.trim()) { decir('No encontré códigos en ese texto. Si el escaneo salió limpio, deja el cuadro vacío o escribe una nota.'); return pintar(); } o.escaneos.push({ fecha: fecha(), codigos: c, rpm: s.rpm, temp: s.temp, volt: s.volt, nota: s.nota.trim() }); anotar(o, c.length ? 'Escaneo OBD2: ' + c.join(', ') : 'Escaneo OBD2 sin códigos'); if (o.estado === 0) o.estado = 1; e.esc = { texto: '', rpm: '', temp: '', volt: '', nota: '' }; }
      A.guardar('ordenes', o);
    }
    pintar();
  });

  async function bajar(nombre, texto) {
    const d = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
    try {
      if (d) await d.save({ filename: nombre, data: texto });
      else if (!window.claude) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto])); a.download = nombre; a.click(); }
      else { decir('Aquí no se pueden descargar archivos.'); pintar(); }
    } catch (x) { decir('La descarga no se completó.'); pintar(); }
  }
  function guardarCot() {
    const c = e.cot; c.repuestos.forEach(r => { r.cant = num(r.cant); r.costo = num(r.costo); r.precio = num(r.precio); }); c.mano.forEach(r => r.valor = num(r.valor)); c.descuento = num(c.descuento); c.iva = num(c.iva);
    if (!c.repuestos.some(r => r.desc.trim()) && !c.mano.some(r => r.desc.trim())) { decir('Escribe al menos un repuesto o un trabajo.'); return false; }
    if (!c.id) { c.id = nid('c'); c.numero = A.siguiente('cotizaciones'); }
    A.guardar('cotizaciones', c);
    const o = A.uno('ordenes', c.ordenId); if (o && o.estado < 2 && c.estado !== 'aprobada') { const n = copia(o); n.estado = 2; anotar(n, `Cotización ${c.numero} lista para aprobar`); A.guardar('ordenes', n); }
    return true;
  }

  const acciones = {
    rol(v) { e.rol = v; location.hash = 'taller'; },
    filtro(v) { e.filtro = v; }, tabla(v) { e.tabla = v; }, promo(v) { e.pro.texto = PROMOS[+v][1]; }, pfiltro(v) { e.pro.filtro = v; }, 'promo-enviar'(v) { const x = copia(A.uno('vehiculos', v)); x.promoFecha = fecha(); A.guardar('vehiculos', x); }, abrir(v) { e.orden = v; const o1 = A.uno('ordenes', v); if (o1 && !o1.codigo) A.guardar('ordenes', { ...copia(o1), codigo: String(1000 + Math.floor(Math.random() * 9000)) }); else if (o1) A.publicar(o1, carro(o1.placa)); if (e.vista !== 'taller') location.hash = 'taller'; scrollTo(0, 0); }, volver() { e.orden = ''; }, carro(v) { e.carro = v; e.ficha = null; scrollTo(0, 0); }, 'volver-v'() { e.carro = ''; e.ficha = null; },
    ejemplos() { const d = ejemplos(); COLECCIONES.forEach(c => (d[c] || []).forEach(x => A.guardar(c, x))); },
    'quitar-ej'() { COLECCIONES.forEach(c => A.lista(c).filter(esEjemplo).forEach(x => A.borrar(c, x.id))); decir('Ejemplos quitados.'); },
    estado(v) { const o = copia(A.uno('ordenes', e.orden)); if (o.estado === +v) return; o.estado = +v; o.salida = +v === 6 ? fecha() : ''; anotar(o, 'Pasó a ' + ESTADOS[+v]); A.guardar('ordenes', o); },
    'quitar-t'(v) { const o = copia(A.uno('ordenes', e.orden)); o.trabajos = o.trabajos.filter(t => t.id !== v); A.guardar('ordenes', o); },
    'cot-nueva'(v) { e.cot = cotVacia(); const o = v && A.uno('ordenes', v); if (o) { e.cot.ordenId = o.id; e.cot.placa = o.placa; if (o.trabajos.length) e.cot.mano = o.trabajos.map(t => ({ desc: t.detalle, valor: 0 })); } e.cotAbierta = true; location.hash = 'cotizador'; scrollTo(0, 0); },
    'cot-abrir'(v) { e.cot = copia(A.uno('cotizaciones', v)); e.cotAbierta = true; location.hash = 'cotizador'; scrollTo(0, 0); },
    'cot-cerrar'() { e.cotAbierta = false; },
    'cot-guardar'() { if (guardarCot()) decir('Cotización guardada.'); },
    'cot-enviar'() { if (e.cot.estado === 'borrador') e.cot.estado = 'enviada'; guardarCot(); },
    'cot-aprobar'() {
      e.cot.estado = 'aprobada'; if (!guardarCot()) return; const o0 = A.uno('ordenes', e.cot.ordenId);
      if (o0) { const o = copia(o0); e.cot.mano.filter(m => m.desc.trim() && !o.trabajos.some(t => t.detalle.toLowerCase() === m.desc.trim().toLowerCase())).forEach(m => o.trabajos.push({ id: nid('t'), servicio: 'mecanica', detalle: m.desc.trim(), estado: 'pendiente' })); if (o.estado < 3) o.estado = 3; anotar(o, `Cliente aprobó la cotización ${e.cot.numero}`); A.guardar('ordenes', o); decir('Aprobada. La orden pasó a reparación.'); } else decir('Cotización aprobada.');
    },
    'cot-rechazar'() { e.cot.estado = 'rechazada'; if (guardarCot()) decir('Cotización marcada como rechazada.'); },
    'linea-mas'(v, c) { e.cot[c].push(c === 'mano' ? { desc: '', valor: 0 } : { desc: '', cant: 1, costo: 0, precio: 0 }); }, 'linea-menos'(v, c) { e.cot[c].splice(+v, 1); },
    cobrar(v) { const o = A.uno('ordenes', v); e.mov = { ...movVacio(), concepto: 'Pago orden ' + o.numero, valor: String(aprobado(v) - pagado(v)), ordenId: v }; if (e.vista !== 'finanzas') location.hash = 'finanzas'; setTimeout(() => document.getElementById('m-valor')?.scrollIntoView({ block: 'center' }), 60); },
    'pre-borrar'(v, c) { confirmar = c + v; }, borrar(v, c) { A.borrar(c, v); confirmar = ''; decir('Registro borrado.'); },
    csv() { const f = filas(e.tabla), q = x => { let s = String(x ?? ''); if (/^[=+@-]/.test(s) && isNaN(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }; bajar(`carvegas-${e.tabla}.csv`, '\ufeff' + [f.cab, ...f.filas.map(r => r.v)].map(r => r.map(q).join(';')).join('\r\n')); },
    respaldo() { bajar(`carvegas-respaldo-${fecha()}.json`, JSON.stringify(A.datos, null, 1)); }
  };
  app.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b) return; const d = b.dataset; if (d.a !== 'pre-borrar' && d.a !== 'borrar') confirmar = ''; acciones[d.a](d.v, d.c); if (d.a === 'cot-enviar' || d.a === 'promo-enviar') setTimeout(pintar, 400); else pintar(); });

  return {
    vistas: Object.keys(NOMBRES),
    menu: () => [...(PERMISOS[e.rol] || []).map(v => [v, NOMBRES[v]]), ['ingreso', e.rol ? 'Cambiar perfil' : 'Ingresar'], ['inicio', 'Página']],
    abrir(h) { if (h !== 'ingreso' && !puede(h)) { location.replace('#ingreso'); return; } if (e.vista !== h) e.buscar = ''; if (h !== 'taller') { if (e.vista === 'taller') e.orden = ''; } e.vista = h; pintar(); },
    estado: () => e, restaurar(d) { e = { ...e, ...d }; }
  };
})();
