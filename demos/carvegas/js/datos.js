/* Datos fijos de CarVegas: servicios, estados del taller, códigos OBD2 y ejemplos. */
const NEGOCIO = { nombre: 'CarVegas', whatsapp: '573127328917' };

// zona = punto del modelo 3D donde se muestra el servicio
const SERVICIOS = [
  { id: 'alineacion', zona: 'alineacion', n: 'Alineación y balanceo', d: 'Ángulos de las ruedas según el fabricante y contrapesos para que cada una gire pareja.', c: 'El carro se va hacia un lado o el timón vibra.' },
  { id: 'llantas', zona: 'llantas', n: 'Llantas y rines', d: 'Escoge medida, rin y labrado. Montaje, rotación, despinche y cambio.', c: 'El labrado está cerca del testigo o el desgaste es disparejo.' },
  { id: 'frenos', zona: 'suspension', n: 'Frenos', d: 'Pastillas, discos, bandas y líquido de frenos.', c: 'Chilla, vibra o el pedal se siente largo.' },
  { id: 'suspension', zona: 'suspension', n: 'Suspensión', d: 'Amortiguadores, bujes, rótulas, terminales y espirales.', c: 'Golpea en los huecos o rebota de más.' },
  { id: 'mecanica', zona: 'mecanica', n: 'Mecánica', d: 'Mantenimiento preventivo y reparación general.', c: 'Pierde fuerza, se calienta, gotea o suena distinto.' },
  { id: 'escaner', zona: 'escaner', n: 'Escáner', d: 'Lectura OBD2 de códigos de falla y datos del motor, guardada en la hoja de vida.', c: 'Se encendió el testigo del motor.' },
  { id: 'baterias', zona: 'baterias', n: 'Baterías', d: 'Prueba de carga, revisión del alternador y cambio.', c: 'Le cuesta encender en la mañana.' },
  { id: 'lubricacion', zona: 'lubricacion', n: 'Lubricación', d: 'Cambio de aceite y filtros con control del próximo kilometraje.', c: 'Llegaste al kilometraje del último cambio.' },
  { id: 'pintura', zona: 'pintura', n: 'Tonería y pintura', d: 'Enderezado de lámina, preparación, igualado de color y pintura.', c: 'Hay golpes, rayones u óxido.' }
];

const SERVICIOS_ANTERIORES = { balanceo: 'Balanceo' };  // órdenes guardadas antes de unir la línea

const ESTADOS = ['Recibido', 'Diagnóstico', 'Por aprobar', 'En reparación', 'Pruebas', 'Listo', 'Entregado'];
const INVENTARIO = ['Llanta de repuesto', 'Gato y cruceta', 'Kit de carretera', 'Radio', 'Tapetes', 'Documentos', 'Copa seguros', 'Objetos de valor'];
const CATEGORIAS = {
  ingreso: ['Orden de trabajo', 'Venta de repuestos', 'Otro ingreso'],
  gasto: ['Repuestos', 'Nómina', 'Arriendo', 'Servicios públicos', 'Herramienta', 'Impuestos', 'Otro gasto']
};

const DTC = {
  P0010: 'Árbol de levas de admisión: circuito del actuador', P0011: 'Árbol de levas de admisión muy adelantado',
  P0016: 'Cigüeñal y árbol de levas no concuerdan', P0101: 'Sensor de flujo de aire (MAF) fuera de rango',
  P0102: 'Sensor MAF: señal baja', P0103: 'Sensor MAF: señal alta', P0113: 'Temperatura de aire de admisión: señal alta',
  P0117: 'Temperatura del refrigerante: señal baja', P0118: 'Temperatura del refrigerante: señal alta',
  P0121: 'Posición del acelerador fuera de rango', P0122: 'Posición del acelerador, sensor 1: señal baja', P0123: 'Posición del acelerador, sensor 1: señal alta',
  P0128: 'El motor no alcanza la temperatura (termostato)', P0130: 'Sensor de oxígeno delantero, banco 1', P0135: 'Calentador del sensor de oxígeno delantero, banco 1',
  P0141: 'Calentador del sensor de oxígeno trasero, banco 1', P0171: 'Mezcla pobre, banco 1', P0172: 'Mezcla rica, banco 1', P0174: 'Mezcla pobre, banco 2',
  P0201: 'Inyector del cilindro 1: circuito', P0202: 'Inyector del cilindro 2: circuito', P0203: 'Inyector del cilindro 3: circuito', P0204: 'Inyector del cilindro 4: circuito',
  P0222: 'Posición del acelerador, sensor 2: señal baja', P0223: 'Posición del acelerador, sensor 2: señal alta',
  P0300: 'Fallas de encendido en varios cilindros', P0301: 'Falla de encendido, cilindro 1', P0302: 'Falla de encendido, cilindro 2', P0303: 'Falla de encendido, cilindro 3', P0304: 'Falla de encendido, cilindro 4',
  P0325: 'Sensor de detonación, banco 1', P0335: 'Sensor de posición del cigüeñal', P0340: 'Sensor de posición del árbol de levas',
  P0401: 'Recirculación de gases (EGR): flujo insuficiente', P0420: 'Catalizador por debajo del límite, banco 1', P0442: 'Fuga pequeña de vapores de gasolina', P0455: 'Fuga grande de vapores de gasolina',
  P0500: 'Sensor de velocidad del vehículo', P0505: 'Control de ralentí', P0506: 'Ralentí más bajo de lo esperado', P0507: 'Ralentí más alto de lo esperado',
  P0562: 'Voltaje del sistema bajo', P0563: 'Voltaje del sistema alto', P0700: 'La transmisión reporta una falla', P2135: 'Los sensores del acelerador no concuerdan'
};
function describirCodigo(c) {
  if (DTC[c]) return DTC[c];
  if (/^[PCBU][13]/.test(c)) return 'Código propio de la marca: consultar el manual del fabricante';
  return { P: 'Falla de motor o transmisión', C: 'Falla de chasis (frenos o dirección)', B: 'Falla de carrocería', U: 'Falla de comunicación entre módulos' }[c[0]] + ': consultar el manual';
}
/* Acepta códigos escritos (P0123) y respuestas crudas del ELM327 a los modos 03 y 07 (43 01 23 ...). */
function leerCodigos(texto) {
  const t = texto.toUpperCase(), hallados = new Set(t.match(/\b[PCBU][0-3][0-9A-F]{3}\b/g) || []);
  for (const linea of t.split(/\n/)) {
    const m = linea.match(/\b4[37]((?:\s*[0-9A-F]{2})+)/);
    if (!m || /[PCBU][0-3][0-9A-F]{3}/.test(linea)) continue;
    let b = m[1].replace(/\s/g, '').match(/../g);
    if (b.length % 2) b = b.slice(1);            // en CAN el primer byte es la cantidad
    for (let i = 0; i + 1 < b.length; i += 2) {
      const n = parseInt(b[i] + b[i + 1], 16);
      if (n) hallados.add('PCBU'[n >> 14] + ((n >> 12) & 3) + (n & 0xfff).toString(16).toUpperCase().padStart(3, '0'));
    }
  }
  return [...hallados];
}

/* Fechas siempre en hora local */
function fecha(dias = 0) { const d = new Date(); d.setDate(d.getDate() + dias); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); }

/* Ejemplos: se cargan solo si alguien toca el botón. Sus id empiezan por "ej-" o su placa por "EJM". */
function ejemplos() {
  const v = (placa, marca, linea, anio, color, km, cliente) => ({ id: placa, placa, marca, linea, anio, color, km, combustible: 'Gasolina', cliente, tel: '', promo: true, notas: 'Dato de ejemplo', creado: fecha(-60) });
  const o = (n, placa, motivo, estado, dias, entrega, km, trabajos, extra = {}) => ({ id: 'ej-o' + n, numero: n, placa, motivo, estado, ingreso: fecha(-dias), entrega: fecha(entrega), salida: estado === 6 ? fecha(entrega) : '', codigo: String(4100 + n * 7), km, gasolina: '1/2', inventario: ['Llanta de repuesto', 'Tapetes'], golpes: '', trabajos: trabajos.map(([servicio, detalle, e], i) => ({ id: 't' + i, servicio, detalle, estado: e })), escaneos: [], bitacora: [{ fecha: fecha(-dias), texto: 'Vehículo recibido' }], ...extra });
  const q = (n, ordenId, placa, estado, repuestos, mano) => ({ id: 'ej-c' + n, numero: n, ordenId, placa, estado, fecha: fecha(-2), repuestos, mano, descuento: 0, iva: 19, nota: '' });
  const m = (n, dias, tipo, categoria, concepto, valor, ordenId = '') => ({ id: 'ej-m' + n, fecha: fecha(-dias), tipo, categoria, concepto, valor, medio: 'Transferencia', ordenId });
  return {
    vehiculos: [v('EJM101', 'Nissan', 'Tiida', '2008', 'Gris', 184200, 'Cliente Ana'), v('EJM202', 'Mazda', 'CX-30', '2022', 'Blanco', 41800, 'Cliente Luis'), v('EJM303', 'Kia', 'Picanto', '2019', 'Amarillo', 96500, 'Cliente Marta'), v('EJM404', 'Mitsubishi', 'Montero', '1996', 'Rojo', 268000, 'Cliente Jorge')],
    ordenes: [
      o(1, 'EJM101', 'Testigo de motor encendido y ralentí alto', 3, 3, 1, 184200, [['escaner', 'Escaneo inicial', 'listo'], ['mecanica', 'Cambio del cuerpo de aceleración', 'proceso'], ['mecanica', 'Reaprendizaje del acelerador', 'pendiente']],
        { escaneos: [{ fecha: fecha(-3), codigos: ['P0123', 'P0223', 'P2135'], rpm: '952', temp: '95', volt: '14.3', nota: 'Los códigos vuelven al arrancar' }] }),
      o(2, 'EJM202', 'Vibra el timón en autopista', 2, 1, 1, 41800, [['alineacion', 'Balanceo de 4 ruedas', 'pendiente'], ['alineacion', 'Alineación', 'pendiente']]),
      o(3, 'EJM303', 'Golpe en la puerta trasera', 3, 6, -1, 96500, [['pintura', 'Enderezar lámina', 'listo'], ['pintura', 'Pintar puerta', 'proceso']]),
      o(4, 'EJM404', 'Golpea al pasar huecos', 0, 0, 3, 268000, [['suspension', 'Revisar suspensión delantera', 'pendiente']]),
      o(5, 'EJM202', 'Cambio de aceite', 6, 40, -40, 38900, [['lubricacion', 'Aceite y filtro', 'listo']])
    ],
    cotizaciones: [
      q(1, 'ej-o1', 'EJM101', 'aprobada', [{ desc: 'Cuerpo de aceleración', cant: 1, costo: 520000, precio: 690000 }], [{ desc: 'Cambio y reaprendizaje', valor: 180000 }]),
      q(2, 'ej-o2', 'EJM202', 'enviada', [], [{ desc: 'Balanceo de 4 ruedas', valor: 80000 }, { desc: 'Alineación', valor: 70000 }]),
      q(3, 'ej-o3', 'EJM303', 'aprobada', [{ desc: 'Materiales de pintura', cant: 1, costo: 110000, precio: 160000 }], [{ desc: 'Lámina y pintura de puerta', valor: 380000 }])
    ],
    movimientos: [m(1, 5, 'ingreso', 'Orden de trabajo', 'Abono orden 3', 300000, 'ej-o3'), m(2, 2, 'gasto', 'Repuestos', 'Cuerpo de aceleración', 520000, 'ej-o1'), m(3, 40, 'ingreso', 'Orden de trabajo', 'Pago orden 5', 210000, 'ej-o5'), m(4, 41, 'gasto', 'Repuestos', 'Aceite y filtro', 120000, 'ej-o5'), m(5, 3, 'gasto', 'Servicios públicos', 'Energía', 260000)]
  };
}
