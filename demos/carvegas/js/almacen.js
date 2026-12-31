/* Almacén: base de datos del artefacto cuando existe; si no, este navegador.
   Para pasar a un servidor propio (Supabase, por ejemplo) solo se cambia este archivo. */
const COLECCIONES = ['vehiculos', 'ordenes', 'cotizaciones', 'movimientos', 'productos'];
const Almacen = {
  modo: 'cargando', error: '', datos: { vehiculos: {}, ordenes: {}, cotizaciones: {}, movimientos: {}, productos: {} },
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
    this.error = ''; this.datos[col][doc.id] = copia; if (col === 'productos') this.oyentes.forEach(f => f());
    if (this._db) return this._escribir(col + '/' + doc.id, () => this._db.doc(col + '/' + doc.id).set(copia));
    this._local();
  },
  borrar(col, id) {
    delete this.datos[col][id];
    if (this._db) return this._escribir(col + '/' + id, () => this._db.doc(col + '/' + id).delete());
    this._local();
  },
  _local() { try { localStorage.setItem('carvegas', JSON.stringify(this.datos)); } catch (e) { this.error = 'Este navegador no dejó guardar los datos.'; } }
};
