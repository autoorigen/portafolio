// Demo · Equipos, personas y movimientos inventados. Los IMEI empiezan por 00, que es el rango de prueba.
window.DEMO_EJEMPLOS = (function () {
  const imei = (n) => { const b = "001010" + String(n).padStart(8, "0"), s = [...b].reverse().reduce((t, c, i) => { const x = c * (i % 2 ? 1 : 2); return t + (x > 9 ? x - 9 : x); }, 0); return b + ((10 - (s % 10)) % 10); };
  const PIEZAS = [["pantalla", "Pantalla"], ["bateria", "Batería", "BAT"], ["camTrasera", "Cámara trasera principal", "CAM"], ["camUltra", "Cámara ultra gran angular"], ["camTele", "Cámara teleobjetivo"], ["camFrontal", "Cámara frontal", "FRO"], ["camIR", "Face ID: cámara infrarroja", "IR"], ["proyector", "Face ID: proyector de puntos"], ["placa", "Placa lógica", "PLA"]];
  const MODELOS = [
    { nombre: "iPhone 14 Pro", modelo: "14-pro", tipo: "iPhone15,2", capacidad: "256 GB", diseno: 3200, actual: 2790, ciclos: 421 },
    { nombre: "iPhone 13", modelo: "13", tipo: "iPhone14,5", capacidad: "128 GB", diseno: 3227, actual: 2520, ciclos: 688 },
    { nombre: "iPhone 15", modelo: "15", tipo: "iPhone15,4", capacidad: "128 GB", diseno: 3349, actual: 3180, ciclos: 164 },
  ];
  // Lo que entregaría el cable (escaner/lector.py) para un equipo inventado
  function lectura(n) {
    const m = MODELOS[(n - 1) % MODELOS.length], serie = "DEMO" + String(n).padStart(5, "0"), i = imei(n);
    return { nombre: m.nombre, modelo: m.modelo, capacidad: m.capacidad, imei: i, serie, informe: {
      fecha: new Date().toISOString(), equipo: { nombre: m.nombre, tipo: m.tipo, modeloVenta: "DEMO", origen: "Vendido como nuevo", capacidad: m.capacidad, ios: "26.2", compilacion: "DEMO" },
      identificadores: [{ label: "Número de serie", valor: serie }, { label: "IMEI", valor: i }],
      bateria: { ciclos: m.ciclos, disenoMah: m.diseno, actualMah: m.actual, saludEstimada: Math.round((m.actual * 100) / m.diseno), nivel: 64, temperatura: 27.4, serial: `DEMO-BAT-${n}` },
      piezas: PIEZAS.map(([k, label, s]) => ({ k, label, serial: s ? `DEMO-${s}-${n}` : null })), historialApple: ["bateria", "pantalla", "camTrasera", "camFrontal", "placa"],
      estado: { activacion: "Activated", buscar: true, supervisado: false }, avisos: [] } };
  }
  const foto = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#d9d2ff"/><stop offset="1" stop-color="#cfe6ff"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><text x="300" y="312" font-family="sans-serif" font-size="38" font-weight="700" fill="#4b4670" text-anchor="middle">Foto de ejemplo</text></svg>');

  const persona = (nombre, n) => ({ nombre, tipoDoc: "cédula de ciudadanía", documento: `00.000.00${n}`, expedida: "", direccion: "Calle Ejemplo 1", ciudad: "Ciudad Ejemplo", telefono: "300 000 0000", correo: "" });
  const haceDias = (n) => { const d = new Date(); d.setHours(10, 0, 0, 0); d.setDate(d.getDate() - n); return d; };

  // Se crean con las mismas acciones que usa una persona, en orden de fecha
  async function sembrar({ pedir, reloj, foto: ponerFoto }) {
    const el = (n) => { const d = haceDias(n); reloj(d.getTime()); return PANEL.dia(d); };
    const revisar = async (n, d) => {
      const e = await pedir("escaner", { udid: "demo" }), m = modelById(e.modelo);
      const pruebas = Object.fromEntries(Object.keys(PANEL_TEXTOS.pruebas).map((k) => [k, { s: "ok", nota: "" }]));
      await pedir("equipos/" + e.id, { ...e, color: d.color, color_nombre: m.colors[d.color].name, calidad: d.calidad, precio: d.precio, notas: d.notas, revision: { piezas: { pantalla: "nada", ...d.piezas }, pruebas: { ...pruebas, ...d.pruebas }, defectos: d.defectos || [], capacidadMaxima: null, buscarApagado: true, imeiLimpio: true, accesorios: d.accesorios || "" } });
      ponerFoto(e.id);
      return e.id;
    };
    const comprar = (equipo_id, fecha, valor, medio, quien, n) => pedir("compras", { equipo_id, vendedor: persona(quien, n), valor, medio, fecha });
    const vender = (equipo_id, fecha, valor, medio, quien, n, mas = []) => pedir("ventas", { items: [{ equipo_id, valor }, ...mas], cliente: persona(quien, n), medio, fecha, garantia: 3, notas: "" });
    const mover = (tipo, categoria, valor, medio, fecha, descripcion = "", equipo_id = null) => pedir("movimientos", { tipo, categoria, valor, medio, fecha, descripcion, equipo_id });

    let f = el(100);
    await pedir("negocio", { razon: "Tienda de Ejemplo", nit: "000.000.000-0", representante: "Representante de Ejemplo", docRepresentante: "", direccion: "Carrera Ejemplo 10", ciudad: "Ciudad Ejemplo", telefono: "300 000 0000", correo: "" });
    await mover("ingreso", "Aporte de capital", 12000000, "Transferencia", f, "Dinero para empezar");
    f = el(95); const a = await revisar(95, { color: 0, calidad: "A", precio: 2650000, notas: "Muy bien cuidado." });
    await comprar(a, f, 2000000, "Transferencia", "Vendedor de Ejemplo Uno", 1);
    f = el(78); await vender(a, f, 2600000, "Nequi", "Cliente de Ejemplo Uno", 1, [{ descripcion: "Vidrio templado", cantidad: 1, valor: 35000 }]);
    f = el(62); const b = await revisar(62, { color: 2, calidad: "B", precio: 1550000, notas: "Funciona perfecto.", piezas: { bateria: "genuina" } });
    await comprar(b, f, 1050000, "Transferencia", "Vendedor de Ejemplo Dos", 2);
    f = el(58); await mover("egreso", PANEL_TEXTOS.repuestos, 90000, "Efectivo", el(58), "Limpieza y botón de volumen", b);
    f = el(35); await mover("egreso", "Publicidad", 150000, "Nequi", f, "Anuncios");
    f = el(24); const c = await revisar(24, { color: 1, calidad: "A", precio: 2350000, notas: "Como nuevo, con caja.", accesorios: "Caja y cable" });
    await comprar(c, f, 1800000, "Transferencia", "Vendedor de Ejemplo Tres", 3); await pedir(`equipos/${c}/publicar`, {});
    f = el(9); const d = await revisar(9, { color: 3, calidad: "B", precio: 2500000, notas: "Pantalla cambiada, táctil perfecto.", piezas: { pantalla: "desconocida" }, pruebas: { truetone: { s: "warn", nota: "No aparece la opción" } },
      defectos: [{ view: "back", type: "dent", sev: "minor", x: 184, y: 30, title: "Golpe leve en la esquina", desc: "No afecta el uso" }] });
    await comprar(d, f, 1700000, "Transferencia", "Vendedor de Ejemplo Cuatro", 4);
    f = el(2); await vender(b, f, 1750000, "Efectivo", "Cliente de Ejemplo Dos", 2);
    f = el(0); await mover("ingreso", "Servicio técnico", 180000, "Efectivo", f, "Cambio de batería");
    await mover("egreso", "Arriendo", 400000, "Transferencia", f);
    await pedir("escaner", { udid: "demo" }); // uno recién leído, para probar la revisión
  }
  return { lectura, foto, sembrar };
})();
