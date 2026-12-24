// PEDIDOS. Regla principal: nadie paga hasta que el proveedor confirme que hay el par.
//
//   consultando ──> disponible ──> pagado
//        │   └────> otra_talla ──(cliente acepta)──> disponible
//        └────────> agotado
//
// Hoy se guardan en este navegador (localStorage), así que cliente y proveedor solo se ven
// si usan el mismo equipo. Para la tienda real hay que cambiar leer() y guardar() por una base
// en línea, y validar allá los precios, el domicilio, los cambios de estado y el pago.
{
  const CLAVE = "tenis_pedidos_v2";
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { return []; } };
  const guardar = (l) => { localStorage.setItem(CLAVE, JSON.stringify(l)); window.dispatchEvent(new Event("pedidos")); };
  const PASOS = { consultando: ["disponible", "otra_talla", "agotado"], otra_talla: ["disponible", "agotado"], disponible: ["pagado", "agotado"], agotado: [], pagado: [] };

  const cambiar = (id, estado, extra = {}) => {
    const l = leer(), p = l.find((x) => x.id === id);
    if (!p) throw new Error("No existe el pedido");
    if (!PASOS[p.estado].includes(estado)) throw new Error(`No se puede pasar de ${p.estado} a ${estado}`);
    Object.assign(p, extra, { estado, cambiado: Date.now() });
    guardar(l);
    return p;
  };

  window.Pedidos = {
    todos: () => leer().sort((a, b) => b.creado - a.creado),
    uno: (id) => leer().find((p) => p.id === id),
    crear({ productoId, color, talla, zonaId, nombre, celular }) {
      const p = producto(productoId), z = zona(zonaId);
      if (!p || !z || !p.tallas.includes(talla) || !p.colores.some((c) => c.nombre === color)) throw new Error("Pedido incompleto");
      const l = leer();
      const nuevo = { id: "T" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(),
        productoId, color, talla, zonaId, nombre, celular, precio: p.precio, domicilio: z.precio,
        estado: TIENDA.inventarioPropio && z.precio != null && p.precio != null ? "disponible" : "consultando", creado: Date.now(), cambiado: Date.now() };
      guardar([...l, nuevo]);
      return nuevo;
    },
    // Respuestas del proveedor
    // El proveedor completa lo que no se sabía al pedir: precio del par y domicilio
    valores(p, { domicilio, precio } = {}) {
      const v = { precio: p.precio ?? precio, domicilio: p.domicilio ?? domicilio };
      if (!(v.precio > 0)) throw new Error("Falta el precio del par");
      if (!(v.domicilio >= 0)) throw new Error("Falta el valor del domicilio");
      return v;
    },
    hay(id, valores) {
      return cambiar(id, "disponible", this.valores(this.uno(id), valores));
    },
    noHay: (id) => cambiar(id, "agotado"),
    hayOtraTalla(id, talla, valores) {
      const p = this.uno(id), v = this.valores(p, valores);
      if (!producto(p.productoId).tallas.includes(talla) || talla === p.talla) throw new Error("Escoge otra talla");
      return cambiar(id, "otra_talla", { tallaOfrecida: talla, ...v });
    },
    // Respuestas del cliente
    aceptarTalla(id) { const p = this.uno(id); return cambiar(id, "disponible", { talla: p.tallaOfrecida, tallaOfrecida: null }); },
    pagar: (id, datos) => cambiar(id, "pagado", datos),
    total: (p) => (p.precio == null || p.domicilio == null ? null : p.precio + p.domicilio),
    mensajeProveedor(p) {
      return `Hola, ¿tienes disponible este par y a qué precio?\n${linea(producto(p.productoId).linea).nombre} ${producto(p.productoId).nombre}\nColor: ${p.color}\nTalla: ${p.talla}\nPedido ${p.id}`;
    },
  };
  // Aviso cuando el cambio se hizo en otra pestaña
  window.addEventListener("storage", (e) => { if (e.key === CLAVE) window.dispatchEvent(new Event("pedidos")); });
}
