/* Almacén: base de datos del artefacto cuando existe; si no, este navegador.
   Para pasar a un servidor propio (Supabase, por ejemplo) solo se cambia este archivo. */
const COLECCIONES = ['vehiculos', 'ordenes', 'cotizaciones', 'movimientos', 'productos'];
const Almacen = {
  modo: 'cargando', error: '', datos: { vehiculos: {}, ordenes: {}, cotizaciones: {}, movimientos: {}, productos: {}, seguimiento: {} },
  alCambiar: () => {}, oyentes: [], _db: null, _cola: {},

  avisar() { this.alCambiar(); this.oyentes.forEach(f => f()); },

  async iniciar() {
    if (window.claude && window.claude.use) {
      const tope = new Promise(r => setTimeout(() => r(null), 15000));
      try { this._db = await Promise.race([window.claude.use('db'), tope]); } catch (e) { this._db = null; }
    }
    if (!this._db) {
      try { Object.assign(this.datos, JSON.parse(localStorage.getItem('carvegas') || '{}')); } catch (e) {}
      this.modo = 'local'; this.avisar(); return;
    }
    const listas = new Set();
    for (const col of COLECCIONES) {
      this._db.collection(col).onSnapshot(s => {
        const nuevo = {};
        s.docs.forEach(d => { const x = d.data(); if (x && x.id) nuevo[x.id] = JSON.parse(JSON.stringify(x)); });
        this.datos[col] = nuevo; listas.add(col);
        if (listas.size === COLECCIONES.length) this.modo = 'nube';
        this.avisar();
      }, () => { this.modo = 'error'; this.error = 'Tu cuenta no tiene permiso para ver los datos del taller, o se perdió la conexión.'; this.avisar(); });
    }
    setTimeout(() => { if (this.modo === 'cargando') { this.modo = 'error'; this.error = 'La base de datos no respondió. Recarga la página para intentarlo de nuevo.'; this.avisar(); } }, 12000);
  },

  lista(col) { return Object.values(this.datos[col]); },
  uno(col, id) { return this.datos[col][id]; },
  siguiente(col) { return this.lista(col).reduce((m, x) => Math.max(m, x.numero || 0), 0) + 1; },

  /* Una escritura a la vez por documento */
  _escribir(ruta, tarea) {
    const p = (this._cola[ruta] || Promise.resolve()).then(tarea).catch(() => { this.error = 'No se pudo guardar el último cambio. Revisa la conexión y vuelve a intentarlo.'; this.avisar(); });
    return this._cola[ruta] = p;
  },
  guardar(col, doc) {
    const copia = JSON.parse(JSON.stringify(doc));
    this.error = ''; this.datos[col][doc.id] = copia; if (col === 'productos') this.oyentes.forEach(f => f()); if (col === 'ordenes') this.publicar(copia, this.datos.vehiculos[doc.placa] || { marca: '', linea: '' });
    if (this._db) return this._escribir(col + '/' + doc.id, () => this._db.doc(col + '/' + doc.id).set(copia));
    this._local();
  },
  borrar(col, id) {
    if (col === 'ordenes') this.retirar(this.datos.ordenes[id]);
    delete this.datos[col][id];
    if (this._db) return this._escribir(col + '/' + id, () => this._db.doc(col + '/' + id).delete());
    this._local();
  },
  /* Estado que ve el cliente con su placa y su código. Se guarda sin placa, nombre ni teléfono: la llave es una huella de placa + código. */
  huella(placa, codigo) { const t = (placa + '-' + codigo).toUpperCase().replace(/[^A-Z0-9-]/g, ''); let r = ''; for (let k = 1; k < 4; k++) { let a = 0xdeadbeef ^ k * 7919, b = 0x41c6ce57 ^ k * 104729; for (const c of t) { a = Math.imul(a ^ c.charCodeAt(0), 2654435761); b = Math.imul(b ^ c.charCodeAt(0), 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); r += (a >>> 0).toString(36); } return r; },
  publicar(o, v) { if (!o.codigo) return; const d = { id: this.huella(o.placa, o.codigo), carro: `${v.marca} ${v.linea}`.trim(), estado: o.estado, entrega: o.entrega, salida: o.salida || '', trabajos: o.trabajos.map(t => ({ t: t.detalle || '', e: t.estado })) }; if (JSON.stringify(this.datos.seguimiento[d.id]) === JSON.stringify(d)) return; this.datos.seguimiento[d.id] = d; if (this._db) return this._escribir('seguimiento/' + d.id, () => this._db.doc('seguimiento/' + d.id).set(d)); this._local(); },
  retirar(o) { if (!o || !o.codigo) return; const id = this.huella(o.placa, o.codigo); delete this.datos.seguimiento[id]; if (this._db) return this._escribir('seguimiento/' + id, () => this._db.doc('seguimiento/' + id).delete()); this._local(); },
  async consultar(placa, codigo) { const id = this.huella(placa, codigo); if (this._db) { const s = await this._db.doc('seguimiento/' + id).get(); return s.exists ? JSON.parse(JSON.stringify(s.data())) : null; } if (this.modo === 'cargando') throw new Error('espera'); return this.datos.seguimiento[id] || null; },
  _local() { try { localStorage.setItem('carvegas', JSON.stringify(this.datos)); } catch (e) { this.error = 'Este navegador no dejó guardar los datos.'; } }
};
