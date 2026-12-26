'use strict';
// Figura que hace los ejercicios. Cada movimiento son dos posturas (a, b) y la figura va de una a otra.
// Lienzo de 200 x 200, piso en y = 182. De lado mira a la derecha.
// cad cadera · t inclinación del tronco (0 = de pie, + adelante) · m mano · p tobillo · m2/p2 la otra mano o pie
// gm / gp: punto alrededor del cual gira la mano / el pie · co / ro: hacia dónde dobla codo / rodilla
const R = Math.PI / 180, L = { tronco: 50, brazo: 28, pierna: 42 };
const mz = (a, b, k) => a + (b - a) * k, mzp = (a, b, k) => [mz(a[0], b[0], k), mz(a[1], b[1], k)];
function giro(a, b, c, k) { // de a hasta b girando alrededor de c
  const A = Math.atan2(a[1] - c[1], a[0] - c[0]); let B = Math.atan2(b[1] - c[1], b[0] - c[0]);
  if (B - A > Math.PI) B -= 2 * Math.PI; if (B - A < -Math.PI) B += 2 * Math.PI;
  const r = mz(Math.hypot(a[0] - c[0], a[1] - c[1]), Math.hypot(b[0] - c[0], b[1] - c[1]), k), g = mz(A, B, k);
  return [c[0] + r * Math.cos(g), c[1] + r * Math.sin(g)];
}
function doblar(a, b, l, lado) { // articulación entre a y b, con dos huesos de largo l
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(.01, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, l * l - d * d / 4));
  return [(a[0] + b[0]) / 2 + lado * h * dy / d, (a[1] + b[1]) / 2 - lado * h * dx / d];
}

const SENT = { cad: [80, 128], t: -3, p: [121, 170] };
const MOV = {
  // empujar
  pressPecho: { a: { ...SENT, m: [103, 86] }, b: { ...SENT, m: [132, 84] }, co: -1, eq: ['silla', 'pila', ['palanca', 118, 20]] },
  pressInclinadoMaq: { a: { ...SENT, t: -22, m: [84, 74] }, b: { ...SENT, t: -22, m: [108, 47] }, co: -1, eq: ['silla', 'pila', ['palanca', 128, 14]] },
  pressBanca: { a: { cad: [122, 126], t: -90, p: [160, 172], m: [70, 112] }, b: { cad: [122, 126], t: -90, p: [160, 172], m: [74, 72] }, co: -1, eq: [['banco', 44, 134, 138], 'barra'] },
  pressInclinado: { a: { cad: [98, 134], t: -58, p: [140, 172], m: [66, 92] }, b: { cad: [98, 134], t: -58, p: [140, 172], m: [72, 54] }, co: -1, eq: ['respaldo', 'mancuerna'] },
  flexion: { a: { cad: [91, 138], t: 69, p: [12, 166], m: [140, 176] }, b: { cad: [93, 159], t: 84, p: [12, 168], m: [140, 176] }, co: 1, ro: 1, eq: [] },
  plancha: { a: { cad: [85, 150], t: 82, p: [4, 168], m: [162, 174] }, b: { cad: [85, 146], t: 80, p: [4, 168], m: [162, 174] }, co: -1, eq: [], codoPiso: 1, lento: 2 },
  pressHombro: { a: { ...SENT, m: [97, 66] }, b: { ...SENT, m: [82, 23] }, co: -1, eq: ['silla'] },
  // tirar
  jalon: { a: { ...SENT, m: [95, 26] }, b: { ...SENT, t: -10, m: [90, 70] }, co: -1, eq: ['asiento', 'pilaD', ['cable', 104, 4], 'agarre'] },
  dominada: { a: { cad: [100, 126], t: 0, p: [84, 188], m: [101, 22] }, b: { cad: [94, 92], t: -4, p: [74, 154], m: [101, 22] }, co: -1, eq: ['barraAlta'] },
  dominadaAs: { a: { cad: [100, 126], t: 0, p: [66, 168], m: [101, 22] }, b: { cad: [94, 92], t: -4, p: [60, 134], m: [101, 22] }, co: -1, eq: ['barraAlta', 'tarima'] },
  remo: { a: { cad: [66, 140], t: 8, p: [142, 156], m: [125, 104] }, b: { cad: [66, 140], t: -6, p: [142, 156], m: [80, 118] }, co: -1, eq: [['banco', 30, 92, 148], 'pilaD', ['cable', 176, 108], 'agarre'] },
  remoMaq: { a: { ...SENT, t: 4, m: [134, 88] }, b: { ...SENT, t: 0, m: [92, 100] }, co: -1, eq: ['asiento', 'pilaD', ['cable', 176, 92], 'agarre', 'pecho'] },
  remoInclinado: { a: { cad: [76, 98], t: 58, p: [84, 176], m: [122, 126] }, b: { cad: [76, 98], t: 54, p: [84, 176], m: [104, 98] }, co: -1, eq: ['barra'] },
  pullover: { a: { cad: [76, 95], t: 18, p: [80, 178], m: [143, 28] }, b: { cad: [76, 95], t: 12, p: [80, 178], m: [98, 103] }, gm: 'h', co: 1, eq: ['pilaD', ['cable', 172, 6], 'agarre'] },
  lumbar: { a: { cad: [98, 104], t: 138, p: [36, 158] }, b: { cad: [98, 104], t: 60, p: [36, 158] }, m: 'pecho', eq: ['lumbar'] },
  facePull: { a: { cad: [70, 95], t: 0, p: [70, 178], m: [125, 36] }, b: { cad: [70, 95], t: -6, p: [70, 178], m: [82, 28] }, co: 1, eq: ['pilaD', ['cable', 176, 30], 'agarre'] },
  // brazo
  curlMaq: { a: { ...SENT, t: 4, m: [130, 108] }, b: { ...SENT, t: 4, m: [112, 66] }, gm: [107, 90], co: -1, eq: ['asiento', 'pilaD', 'atril', 'agarre'] },
  curl: { a: { cad: [90, 95], t: 0, p: [90, 178], m: [98, 100] }, b: { cad: [90, 95], t: -2, p: [90, 178], m: [106, 50] }, gm: [92, 73], co: -1, eq: [] },
  tricepsPolea: { a: { cad: [86, 95], t: 8, p: [86, 178], m: [119, 62] }, b: { cad: [86, 95], t: 8, p: [86, 178], m: [102, 101] }, gm: [94, 74], co: -1, eq: ['pilaD', ['cable', 128, 4], 'agarre'] },
  tricepsMaq: { a: { ...SENT, t: 4, m: [112, 64] }, b: { ...SENT, t: 4, m: [132, 104] }, gm: [107, 90], co: -1, eq: ['asiento', 'pilaD', 'atril', 'agarre'] },
  fondosMaq: { a: { ...SENT, t: 6, m: [92, 104] }, b: { ...SENT, t: 4, m: [92, 132] }, co: -1, eq: ['silla', 'pilaD', 'agarre'] },
  fondosAs: { a: { cad: [92, 130], t: 6, p: [58, 172], m: [104, 106] }, b: { cad: [94, 102], t: 4, p: [60, 144], m: [104, 106] }, co: -1, eq: ['tarima', 'paralelas'] },
  copa: { a: { ...SENT, m: [58, 58] }, b: { ...SENT, m: [84, 23] }, gm: [83, 51], co: 1, eq: ['silla', 'mancuerna'] },
  // pierna
  prensa: { a: { cad: [62, 146], t: -44, p: [98, 108], m: [58, 140] }, b: { cad: [62, 146], t: -44, p: [120, 88], m: [58, 140] }, co: -1, eq: ['prensa'], pie: -50 },
  pantPrensa: { a: { cad: [62, 146], t: -44, p: [118, 88], m: [58, 140] }, b: { cad: [62, 146], t: -44, p: [122, 85], m: [58, 140] }, co: -1, eq: ['prensa'], pie: -75, pieB: -30 },
  extCuad: { a: { ...SENT, m: [84, 134], p: [117, 169] }, b: { ...SENT, m: [84, 134], p: [161, 118] }, gp: [121, 128], co: -1, eq: ['silla', 'pila', 'rodillo'], dosPies: 1 },
  curlFemSent: { a: { ...SENT, m: [84, 134], p: [162, 122] }, b: { ...SENT, m: [84, 134], p: [108, 167] }, gp: [121, 128], co: -1, eq: ['silla', 'pila', 'rodillo'], dosPies: 1 },
  curlFem: { a: { cad: [104, 122], t: 90, p: [21, 126], m: [170, 142] }, b: { cad: [104, 122], t: 90, p: [58, 81], m: [170, 142] }, gp: [62, 123], co: -1, eq: [['banco', 58, 170, 134], 'rodilloA'], dosPies: 1 },
  sentadilla: { a: { cad: [94, 95], t: 4, p: [94, 178] }, b: { cad: [66, 140], t: 38, p: [94, 178] }, m: 'barra', eq: ['barraH'] },
  hack: { a: { cad: [84, 98], t: -16, p: [116, 174] }, b: { cad: [70, 142], t: -16, p: [116, 174] }, m: 'barra', eq: ['hack'] },
  zancada: { a: { cad: [94, 100], t: 0, p: [124, 178], p2: [62, 170] }, b: { cad: [94, 134], t: 2, p: [124, 178], p2: [54, 172] }, m: 'cuelga', eq: ['mancuerna'] },
  patada: { a: { cad: [88, 98], t: 30, p: [92, 178], m: [148, 92] }, b: { cad: [88, 98], t: 38, p: [20, 142], m: [148, 92] }, a2: [92, 178], gp: 'c', co: -1, eq: ['apoyo'] },
  empuje: { a: { cad: [90, 154], t: -52, p: [138, 176], m: [92, 144] }, b: { cad: [102, 122], t: -90, p: [138, 176], m: [104, 112] }, co: -1, eq: ['bancoAlto', 'barraC'] },
  rumano: { a: { cad: [92, 95], t: 2, p: [92, 178] }, b: { cad: [72, 100], t: 74, p: [92, 178] }, m: 'cuelga', eq: ['barra'] },
  pantPie: { a: { cad: [90, 97], t: 0, p: [90, 180], m: [104, 34] }, b: { cad: [90, 86], t: 0, p: [92, 168], m: [104, 24] }, co: -1, eq: ['hombreras'], pie: -4, pieB: 38 },
  pantSent: { a: { ...SENT, p: [118, 176], m: [112, 118] }, b: { ...SENT, p: [119, 162], m: [112, 110] }, co: -1, eq: ['asiento', 'muslo'], pie: -8, pieB: 38 },
  // abdomen
  crunch: { a: { cad: [104, 170], t: -88, p: [142, 176] }, b: { cad: [104, 170], t: -56, p: [142, 176] }, m: 'cabeza', eq: [] },
  abMaq: { a: { ...SENT, t: -8 }, b: { ...SENT, t: 34 }, m: 'cabeza', eq: ['silla', 'pila'] },
  abPolea: { a: { cad: [84, 136], t: 18, p: [42, 176] }, b: { cad: [80, 138], t: 84, p: [42, 176] }, m: 'cabeza', eq: ['pilaD', ['cable', 140, 4]], rodilla: [84, 176] },
  piernas: { a: { cad: [80, 104], t: 0, p: [84, 186], m: [106, 80] }, b: { cad: [80, 104], t: -4, p: [160, 90], m: [106, 80] }, gp: 'c', co: -1, eq: ['torre'], dosPies: 1 },
  // de frente (se dibuja un lado y se refleja)
  lateral: { frente: 1, a: { m: [128, 104], c: [126, 76] }, b: { m: [174, 48], c: [148, 46] }, eq: ['mancuerna'] },
  lateralMaq: { frente: 1, sentado: 1, a: { m: [134, 88], c: [127, 76] }, b: { m: [162, 38], c: [148, 48] }, eq: ['almohadilla', 'pilasF'] },
  aperturas: { frente: 1, sentado: 1, a: { m: [156, 42], c: [146, 64] }, b: { m: [105, 40], c: [109, 64] }, eq: ['agarreF', 'pilasF'] },
  posterior: { frente: 1, sentado: 1, atras: 1, a: { m: [106, 58], c: [114, 60] }, b: { m: [172, 58], c: [146, 58] }, eq: ['agarreF', 'pilasF'] },
  cruce: { frente: 1, a: { m: [168, 44], c: [146, 50] }, b: { m: [105, 98], c: [130, 82] }, eq: ['cablesF', 'agarreF'] },
  abrir: { frente: 1, sentado: 1, a: { m: [122, 122], c: [128, 92], k: [110, 136], p: [109, 176] }, b: { m: [122, 122], c: [128, 92], k: [150, 134], p: [154, 172] }, eq: ['almohadillaR'] },
  cerrar: { frente: 1, sentado: 1, a: { m: [122, 122], c: [128, 92], k: [150, 134], p: [154, 172] }, b: { m: [122, 122], c: [128, 92], k: [109, 136], p: [109, 176] }, eq: ['almohadillaI'] },
  rotar: { frente: 1, sentado: 1, gira: 1, a: { m: [112, 74], c: [126, 78] }, b: { m: [112, 74], c: [126, 78] }, eq: [] },
  // cardio: ciclo continuo
  caminar: { ciclo: 'paso', amp: 24, alto: 9, t: 2, eq: ['banda'], vel: .9 },
  trotar: { ciclo: 'paso', amp: 31, alto: 26, t: 9, eq: ['piso'], vel: 1.5 },
  bici: { ciclo: 'bici', eq: ['bici'], vel: 1.1 }, eliptica: { ciclo: 'eliptica', eq: ['eliptica'], vel: .8 },
  escalar: { ciclo: 'escalar', eq: ['escalones'], vel: .7 }, lazo: { ciclo: 'lazo', eq: ['lazo'], vel: 1.8 }, skate: { ciclo: 'skate', eq: ['tabla'], vel: .45 },
  remar: { a: { cad: [70, 146], t: 26, p: [122, 156], m: [146, 108] }, b: { cad: [44, 146], t: -18, p: [122, 156], m: [54, 116] }, co: -1, eq: ['remoErgo', ['cable', 170, 122], 'agarre'] },
};
const M_EJ = {
  'press-pecho-maquina': 'pressPecho', 'press-inclinado-maquina': 'pressInclinadoMaq', 'pec-deck': 'aperturas', 'cruce-poleas': 'cruce', 'press-banca': 'pressBanca', 'press-inclinado-mancuernas': 'pressInclinado', 'press-smith': 'pressBanca', flexiones: 'flexion',
  'jalon-pecho': 'jalon', 'remo-sentado-polea': 'remo', 'remo-maquina': 'remoMaq', 'remo-barra-t': 'remoInclinado', 'dominadas-asistidas': 'dominadaAs', dominadas: 'dominada', 'pullover-polea': 'pullover', 'remo-mancuerna': ['remoInclinado', 'mancuerna'], 'extension-lumbar': 'lumbar',
  'press-hombro-maquina': ['pressHombro', 'pila', 'agarre'], 'press-hombro-mancuernas': ['pressHombro', 'mancuerna'], 'elevacion-lateral': 'lateral', 'elevacion-lateral-maquina': 'lateralMaq', 'deltoide-posterior': 'posterior', 'face-pull': 'facePull',
  'curl-maquina': 'curlMaq', 'curl-polea': ['curl', 'pilaD', ['cable', 128, 180], 'agarre'], 'curl-barra': ['curl', 'barra'], 'curl-mancuernas': ['curl', 'mancuerna'], 'curl-martillo': ['curl', 'mancuerna'],
  'extension-triceps-polea': 'tricepsPolea', 'triceps-maquina': 'tricepsMaq', 'fondos-maquina': 'fondosMaq', 'fondos-asistidos': 'fondosAs', 'copa-mancuerna': 'copa',
  prensa: 'prensa', 'extension-cuadriceps': 'extCuad', 'sentadilla-hack': 'hack', sentadilla: 'sentadilla', 'sentadilla-smith': ['sentadilla', 'guia'], zancadas: 'zancada',
  'curl-femoral-acostado': 'curlFem', 'curl-femoral-sentado': 'curlFemSent', abductores: 'abrir', aductores: 'cerrar', 'patada-gluteo': 'patada', 'empuje-cadera': 'empuje', 'peso-muerto-rumano': 'rumano',
  'pantorrilla-pie': 'pantPie', 'pantorrilla-sentado': 'pantSent', 'pantorrilla-prensa': 'pantPrensa',
  abdominales: 'crunch', 'abdominal-maquina': 'abMaq', 'abdominal-polea': 'abPolea', 'elevacion-piernas': 'piernas', oblicuos: 'crunch', 'rotacion-torso': 'rotar', plancha: 'plancha',
  caminadora: 'caminar', eliptica: 'eliptica', bicicleta: 'bici', escaladora: 'escalar', 'remo-cardio': 'remar', lazo: 'lazo', trote: 'trotar', skate: 'skate',
};
// Para máquinas que agrega el usuario: un movimiento típico del grupo.
const M_GRUPO = { pecho: 'pressPecho', espalda: 'remoMaq', hombros: 'pressHombro', biceps: 'curlMaq', triceps: 'tricepsPolea', cuadriceps: 'extCuad', gluteo: 'patada', pantorrilla: 'pantPie', abdomen: 'abMaq', cardio: 'caminar' };
function movimiento(e) {
  const x = M_EJ[e.id] || M_GRUPO[e.grupo] || 'curl', [n, ...mas] = Array.isArray(x) ? x : [x];
  const eq = mas.includes('mancuerna') ? MOV[n].eq.filter((q) => q !== 'barra') : MOV[n].eq;
  return { ...MOV[n], eq: [...eq, ...mas] };
}

// ───────── dibujo ─────────
const f1 = (n) => Math.round(n * 10) / 10;
function hueso(a, b, ra, rb, relleno) { // miembro: ancho ra en a, rb en b, con puntas redondas
  const d = Math.max(.01, Math.hypot(b[0] - a[0], b[1] - a[1])), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, q = (p, r) => `${f1(p[0] + nx * r)},${f1(p[1] + ny * r)}`;
  return `<path d="M${q(a, ra)}L${q(b, rb)}A${rb},${rb} 0 0 0 ${q(b, -rb)}L${q(a, -ra)}A${ra},${ra} 0 0 0 ${q(a, ra)}Z" fill="${relleno}" stroke="#0d0d0f" stroke-width=".7"/>`;
}
function vientre(a, b, lado, sep, i, f, g, clase) { // músculo sobre el hueso a-b, de i a f, corrido hacia un lado
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(.01, Math.hypot(dx, dy)), c = (i + f) / 2;
  return `<ellipse cx="${f1(a[0] + dx * c - lado * sep * dy / d)}" cy="${f1(a[1] + dy * c + lado * sep * dx / d)}" rx="${f1(d * (f - i) / 2)}" ry="${g}" transform="rotate(${f1(Math.atan2(dy, dx) / R)} ${f1(a[0] + dx * c - lado * sep * dy / d)} ${f1(a[1] + dy * c + lado * sep * dx / d)})" class="${clase}"/>`;
}
const linea = (a, b, w = 3, c = 'eq') => `<path d="M${f1(a[0])},${f1(a[1])}L${f1(b[0])},${f1(b[1])}" class="${c}" stroke-width="${w}"/>`;
const caja = (x, y, w, h, r = 3, c = 'tapiz') => `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" rx="${r}" class="${c}"/>`;
const disco = (p, r, c = 'disco') => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" class="${c}"/>`;
const pesa = (p) => caja(p[0] - 9, p[1] - 5, 5, 10, 1.5, 'disco') + caja(p[0] + 4, p[1] - 5, 5, 10, 1.5, 'disco') + linea([p[0] - 5, p[1]], [p[0] + 5, p[1]], 2.5);
const placas = (x, k) => `${linea([x + 9, 40], [x + 9, 180], 1.5)}${[0, 1, 2, 3, 4, 5, 6].map((i) => caja(x, 124 + i * 8 - (i < 3 ? k * 26 : 0), 18, 7, 1, i < 3 ? 'placaSube' : 'disco')).join('')}`;

function equipoDetras(m, P, k) {
  let s = '';
  for (const q of m.eq) {
    const [n, x, y, z] = Array.isArray(q) ? q : [q], { h, c, mano, pie, rod } = P;
    if (n === 'silla' || n === 'asiento') { s += caja(62, 138, 46, 8) + linea([84, 146], [84, 180], 5) + linea([62, 181], [110, 181], 4); if (n === 'silla') { const a = m.a.t * R - .02; s += linea([66, 140], [66 + 72 * Math.sin(a), 140 - 72 * Math.cos(a)], 9, 'tapizL'); } }
    if (n === 'pila') s += placas(10, k); if (n === 'pilaD') s += placas(172, k);
    if (n === 'palanca') s += linea([x, y], [mano[0] + 4, mano[1]], 5) + linea([28, 40], [x, y], 4) + disco([x, y], 4);
    if (n === 'cable') s += linea([x, y], mano, 1.4, 'cable') + disco([x, y], 5) + (m.eq.includes('pilaD') ? linea([x, y], [181, y > 60 ? y : 6], 3) + linea([181, 6], [181, 180], 3) : '');
    if (n === 'banco') s += caja(x, y === undefined ? 134 : z, y - x, 8) + linea([x + 12, z + 8], [x + 12, 181], 4) + linea([y - 12, z + 8], [y - 12, 181], 4);
    if (n === 'respaldo') s += linea([100, 144], [48, 111], 9, 'tapizL') + linea([98, 145], [122, 145], 9, 'tapizL') + linea([104, 148], [104, 181], 5) + linea([62, 124], [70, 181], 4);
    if (n === 'barraAlta') s += linea([60, 18], [142, 18], 4) + linea([60, 18], [60, 181], 4);
    if (n === 'tarima') s += caja(rod[0] - 26, rod[1] + 6, 42, 7) + linea([42, rod[1] + 10], [42, 181], 4);
    if (n === 'paralelas') s += linea([88, 112], [140, 112], 4) + linea([136, 112], [136, 181], 4);
    if (n === 'pecho') s += caja(94, 76, 8, 34, 4) + linea([98, 110], [104, 140], 4);
    if (n === 'atril') s += linea([96, 100], [118, 100], 9, 'tapizL') + linea([108, 104], [114, 180], 4);
    if (n === 'lumbar') s += linea([80, 118], [102, 114], 12, 'tapizL') + linea([90, 122], [80, 181], 5) + linea([28, 164], [46, 172], 6, 'tapizL') + linea([38, 168], [80, 181], 4);
    if (n === 'prensa') { s += linea([24, 90], [70, 158], 9, 'tapizL') + linea([60, 158], [86, 160], 9, 'tapizL') + linea([60, 162], [60, 181], 5) + linea([76, 172], [178, 60], 4); const o = [pie[0] + 9, pie[1] - 7]; s += linea([o[0] - 17, o[1] - 19], [o[0] + 17, o[1] + 19], 6) + disco([o[0] + 14, o[1] - 12], 15); }
    if (n === 'bancoAlto') s += caja(28, 126, 32, 11) + linea([44, 137], [44, 181], 7);
    if (n === 'hack') s += linea([h[0] - 9, h[1] - 12], [c[0] - 11, c[1] + 6], 9, 'tapizL') + linea([48, 30], [86, 176], 3) + linea([98, 181], [138, 172], 5);
    if (n === 'apoyo') s += linea([148, 92], [148, 181], 4) + linea([126, 98], [150, 98], 8, 'tapizL');
    if (n === 'guia') s += linea([h[0] + 3, 10], [h[0] + 3, 181], 0) + linea([100, 14], [100, 181], 3);
    if (n === 'hombreras') s += linea([h[0] - 8, h[1] - 9], [152, h[1] - 9], 7, 'tapizL') + linea([152, 20], [152, 181], 4) + caja(100, 178, 22, 6, 1, 'disco');
    if (n === 'torre') s += linea([64, 34], [64, 108], 8, 'tapizL') + linea([84, 84], [114, 84], 6, 'tapizL') + linea([58, 24], [58, 181], 4);
    if (n === 'banda') s += linea([18, 182], [172, 182], 7) + linea([160, 180], [168, 84], 4) + linea([150, 84], [172, 80], 5) + [0, 1, 2, 3, 4].map((i) => linea([mz(24, 164, 1 - ((P.f * .9 + i / 5) % 1)), 179], [mz(24, 164, 1 - ((P.f * .9 + i / 5) % 1)) - 8, 179], 1.5, 'cable')).join('');
    if (n === 'piso' || n === 'tabla') s += [0, 1, 2, 3].map((i) => { const u = 1 - ((P.f * (n === 'piso' ? 1 : 2) + i / 4) % 1); return linea([u * 230 - 20, 188], [u * 230 - 46, 188], 2, 'cable'); }).join('');
    if (n === 'tabla') s += `<path d="M48,166 q8,8 16,8 H132 q8,0 16,-8" class="eq" stroke-width="5"/>` + disco([72, 181], 5) + disco([124, 181], 5);
    if (n === 'bici') s += disco([146, 148], 28, 'aro') + linea([84, 106], [100, 148], 5) + linea([100, 148], [146, 148], 5) + linea([146, 148], [138, 80], 5) + caja(66, 100, 32, 7, 4) + disco([100, 148], 12, 'aro') + linea([80, 181], [160, 181], 4) + linea([100, 148], [96, 181], 4);
    if (n === 'eliptica') s += disco([44, 154], 22, 'aro') + linea([30, 181], [170, 181], 4) + linea([150, 181], [150, 90], 4) + linea([pie[0] - 26, pie[1] + 7], [pie[0] + 24, pie[1] + 7], 5) + linea(mano, [150, 128], 4);
    if (n === 'escalones') s += [0, 1, 2, 3].map((i) => { const o = P.f % 1 * 28; return linea([66 + i * 28 - o, 190 - i * 18 + o * .64], [94 + i * 28 - o, 190 - i * 18 + o * .64], 5); }).join('') + linea([160, 170], [150, 70], 4);
    if (n === 'remoErgo') s += linea([14, 164], [170, 164], 5) + caja(h[0] - 14, 152, 28, 7, 3) + disco([172, 134], 24, 'aro') + linea([24, 164], [24, 181], 4) + linea([160, 164], [160, 181], 4);
    if (n === 'lazo') s += `<ellipse cx="${f1(mano[0])}" cy="${f1(mano[1] - 6)}" rx="46" ry="${f1(Math.abs(Math.cos(P.f * 2 * Math.PI)) * 82)}" class="cable" fill="none" stroke-width="1.8" />`;
  }
  return s;
}
function equipoDelante(m, P) {
  let s = '';
  for (const n of m.eq) {
    const { mano, pie, c, h } = P;
    if (n === 'barra') s += disco(mano, 17) + disco(mano, 4, 'eje'); if (n === 'barraC') s += disco([h[0] + 1, h[1] - 12], 20) + disco([h[0] + 1, h[1] - 12], 4, 'eje');
    if (n === 'barraH') s += disco([c[0] - 7, c[1] - 6], 18) + disco([c[0] - 7, c[1] - 6], 4, 'eje');
    if (n === 'mancuerna') s += pesa(mano); if (n === 'agarre') s += disco(mano, 4, 'eje');
    if (n === 'rodillo') s += disco([pie[0] + (m.b.p[0] > m.a.p[0] ? 6 : -6), pie[1] - 7], 7, 'tapiz'); if (n === 'rodilloA') s += disco([pie[0] + 4, pie[1] - 9], 7, 'tapiz');
    if (n === 'muslo') s += caja(P.rod[0] - 26, P.rod[1] - 19, 30, 9, 4) + linea([P.rod[0] - 10, P.rod[1] - 18], [150, 92], 4) + caja(116, 178, 24, 6, 1, 'disco');
  }
  return s;
}

function posturaCiclo(m, f) {
  const w = f * 2 * Math.PI, s = Math.sin(w), c = Math.cos(w), sube = (x) => Math.max(0, x);
  if (m.ciclo === 'paso') {
    const y = 97 - Math.abs(c) * (m.alto > 15 ? 5 : 2), pie = (g) => [92 + Math.cos(g) * m.amp, 176 - sube(Math.sin(g)) * m.alto], hx = 92 + 50 * Math.sin(m.t * R), hy = y - 48;
    const brazo = (g) => m.alto > 15 ? [hx + 14 + Math.cos(g) * 20, hy + 30 - Math.cos(g) * 12] : [hx + 4 + Math.cos(g) * 20, hy + 50 - Math.abs(Math.cos(g)) * 5];
    return { cad: [92, y], t: m.t, p: pie(-w), p2: pie(-w + Math.PI), m: brazo(-w + Math.PI), m2: brazo(-w), f };
  }
  if (m.ciclo === 'bici') return { cad: [82, 94], t: 34, p: [100 + 14 * c, 142 + 14 * s], p2: [100 - 14 * c, 142 - 14 * s], m: [142, 80], f };
  if (m.ciclo === 'eliptica') return { cad: [92, 92 + s * 2], t: 4, p: [92 + 28 * c, 164 + 9 * s], p2: [92 - 28 * c, 164 - 9 * s], m: [124 + 16 * c, 72], m2: [124 - 16 * c, 72], f };
  if (m.ciclo === 'escalar') return { cad: [92, 92 + Math.abs(s) * 3], t: 10, p: [102 + 14 * c, 152 - 18 * c], p2: [102 - 14 * c, 152 + 18 * c], m: [144, 84], f };
  if (m.ciclo === 'lazo') { const y = sube(s) * 12; return { cad: [92, 99 - y], t: 0, p: [92, 178 - y], p2: [94, 178 - y], m: [110, 92 - y], f }; }
  // skate: un impulso con el pie de atrás y luego se desliza agachado
  const imp = f % 1 < .5, u = (f % 1) * 2 % 1, g = Math.sin(u * Math.PI);
  return { cad: [96 - (imp ? g * 4 : 0), imp ? 98 : 98 + g * 12], t: imp ? 14 + g * 8 : 12 + g * 12, p: [118, 165], p2: imp ? [mz(84, 40, g), mz(163, 177, Math.min(1, g * 1.6))] : [80, 164], m: [130, 76 + g * 6], m2: [62, 80 - g * 8], f };
}
function dibujarFrente(m, k, on) {
  const E = 'fig', A = m.a, B = m.b, x0 = 100, sub = m.sentado ? 10 : 0, sway = m.gira ? (k * 2 - 1) : 0;
  const hy = 48 + sub, cy = m.sentado ? 126 : 100, est = m.gira ? 1 - Math.abs(sway) * .35 : 1;
  const lado = (sg) => {
    const X = (p) => [x0 + sg * (p[0] - x0) * est + sway * (p[1] < 100 ? 10 : 0), p[1]], hom = X([122, hy]), c = X(mzp(A.c, B.c, k)), mano = X(mzp(A.m, B.m, k));
    const cad = [x0 + sg * 10, cy], kn = m.sentado ? mzp(A.k || [116, 138], B.k || [116, 138], k) : [112, 140], p = m.sentado ? mzp(A.p || [118, 176], B.p || [118, 176], k) : [113, 177];
    const K = [x0 + sg * (kn[0] - x0), kn[1]], Pp = [x0 + sg * (p[0] - x0), p[1]];
    let s = hueso(cad, K, 10, 7.5, `url(#${E}C)`) + hueso(K, Pp, 7, 4.5, `url(#${E}C)`) + hueso([Pp[0], Pp[1] + 1], [Pp[0] + sg * 3, Pp[1] + 5], 4.5, 4, `url(#${E}O)`);
    if (on('cuadriceps')) s += vientre(cad, K, 0, 0, .1, .9, 6, 'mus'); if (on('gluteo')) s += vientre(cad, K, -sg, 7, -.15, .45, 5, on('gluteo'));
    if (on('aductores')) s += vientre(cad, K, sg, 4.5, .1, .85, 4.5, on('aductores'));
    const br = hueso(hom, c, 8, 6, `url(#${E}C)`) + hueso(c, mano, 6, 4, `url(#${E}C)`) + disco(mano, 4.6, 'piel') + (on('hombros') ? disco([hom[0] + sg, hom[1]], 9, on('hombros')) : '') + (on('biceps') ? vientre(hom, c, 0, 0, .3, .95, 5, on('biceps')) : '') + (on('triceps') ? vientre(hom, c, 0, 0, .3, .95, 5, on('triceps')) : '');
    let eq = '';
    for (const n of m.eq) {
      if (n === 'mancuerna') eq += pesa(mano); if (n === 'agarreF') eq += linea([mano[0], mano[1] - 11], [mano[0], mano[1] + 11], 5) + disco(mano, 3, 'eje');
      if (n === 'almohadilla') eq += disco([c[0] + sg * 7, c[1] + 4], 7, 'tapiz'); if (n === 'almohadillaR') eq += caja(K[0] + (sg > 0 ? 7 : -15), K[1] - 14, 8, 28, 4); if (n === 'almohadillaI') eq += caja(K[0] + (sg > 0 ? -15 : 7), K[1] - 14, 8, 28, 4);
      if (n === 'cablesF') eq += linea([x0 + sg * 92, 14], mano, 1.4, 'cable') + linea([x0 + sg * 92, 8], [x0 + sg * 92, 182], 4);
      if (n === 'pilasF') eq = linea([x0 + sg * 86, 26], [x0 + sg * 86, 181], 4) + [0, 1, 2, 3, 4].map((i) => caja(x0 + sg * 86 - 8, 138 + i * 8 - (i < 2 ? k * 22 : 0), 16, 7, 1, i < 2 ? 'placaSube' : 'disco')).join('') + eq;
    }
    return { s, br, eq };
  };
  const d = lado(1), i = lado(-1), T = x0 + sway * 10, w = 21 * est, asiento = m.sentado ? caja(80, 40 + sub, 40, 96, 8) + caja(74, 136, 52, 9) + linea([100, 144], [100, 181], 6) + linea([78, 181], [122, 181], 4) : linea([70, 184], [130, 184], 2, 'cable');
  const torso = `<path d="M${f1(T - 6)},${hy - 12}h12l${f1(w - 6)},9q3,3 1,9q-3,26 -${f1(w * .42)},${cy - hy - 6}h-${f1(w * 1.14)}q-${f1(w * .3)},-${cy - hy - 26} -${f1(w * .42 + 1)},-${cy - hy - 6}q-2,-6 1,-9z" fill="url(#${E}C)"/>`;
  let mu = '';
  for (const g of [1, -1]) {
    const X = (x) => f1(T + g * x * est);
    if (!m.atras && on('pecho')) mu += `<ellipse cx="${X(10)}" cy="${hy + 10}" rx="${f1(9.5 * est)}" ry="8" class="${on('pecho')}"/>`;
    if (on('abdomen')) mu += [0, 1, 2].map((j) => `<rect x="${X(5) - 4}" y="${hy + 23 + j * 9}" width="8" height="7.5" rx="2.5" class="${on('abdomen')}"/>`).join('');
    if (on('oblicuos')) mu += `<ellipse cx="${X(13)}" cy="${hy + 36}" rx="3.6" ry="14" class="${on('oblicuos')}"/>`;
    if (m.atras && on('espalda')) mu += `<ellipse cx="${X(10)}" cy="${hy + 18}" rx="7" ry="13" class="${on('espalda')}"/>`; if (m.atras && on('trapecio')) mu += `<ellipse cx="${X(5)}" cy="${hy + 3}" rx="5" ry="11" class="${on('trapecio')}"/>`;
  }
  const cabeza = hueso([T, hy - 12], [T, hy - 20], 5, 5, `url(#${E}C)`) + `<ellipse cx="${T}" cy="${hy - 30}" rx="9.5" ry="12.5" fill="url(#${E}C)"/><path d="M${T - 9.5},${hy - 30}a9.5,13 0 0 1 19,0q-9.5,${m.atras ? 12 : -9} -19,0" fill="#1b1b1e"/>`;
  return asiento + (m.atras ? d.eq + i.eq : '') + d.s + i.s + torso + mu + cabeza + d.br + i.br + (m.atras ? '' : d.eq + i.eq);
}
function dibujarFigura(e, f) { // f = tiempo en ciclos
  const m = movimiento(e), zs = zonasDe(e), on = (z) => (zs[0] === z ? 'mus' : zs.includes(z) ? 'mus dos' : '');
  const w = (f / (m.lento || 1)) % 1, k = (1 - Math.cos(w * 2 * Math.PI)) / 2;
  if (m.frente) return dibujarFrente(m, k, on);
  let q;
  if (m.ciclo) q = posturaCiclo(m, f);
  else {
    const { a, b } = m, cad = mzp(a.cad, b.cad, k), t = mz(a.t, b.t, k), h = [cad[0] + 50 * Math.sin(t * R), cad[1] - 50 * Math.cos(t * R)];
    const gm = m.gm === 'h' ? h : m.gm, gp = m.gp === 'c' ? cad : m.gp;
    q = { cad, t, f, p: gp ? giro(a.p, b.p, gp, k) : mzp(a.p, b.p, k), m: a.m ? (gm ? giro(a.m, b.m, gm, k) : mzp(a.m, b.m, k)) : null, p2: a.p2 ? mzp(a.p2, b.p2, k) : m.a2 };
  }
  const { cad } = q, ax = [Math.sin(q.t * R), -Math.cos(q.t * R)], fr = [-ax[1], ax[0]], en = (u, v) => [cad[0] + ax[0] * u + fr[0] * v, cad[1] + ax[1] * u + fr[1] * v]; // u sube por el tronco, v hacia el frente
  const h = en(50, 0);
  const mano = q.m || { pecho: en(38, 13), barra: en(54, 8), cabeza: en(66, 11), cuelga: [h[0] + 1, h[1] + 55] }[m.m];
  const co = m.co || (m.m ? -1 : (m.ciclo ? -1 : 1)), ro = m.ro || 1;
  const codo = m.codoPiso ? [h[0], 174] : doblar(h, mano, L.brazo, co), rod = m.rodilla || doblar(cad, q.p, L.pierna, ro);
  const mano2 = q.m2 || [mano[0] + 3, mano[1] - 1], pie2 = q.p2 || [q.p[0] + 4, q.p[1] - 1];
  const codo2 = m.codoPiso ? codo : doblar([h[0] + 2, h[1]], mano2, L.brazo, co), rod2 = m.rodilla || doblar(cad, pie2, L.pierna, ro);
  const P = { ...q, h: cad, c: h, mano, pie: q.p, rod };
  const tono = 'url(#figC)', osc = 'url(#figO)';
  const pieDe = (rd, p, c) => { const an = Math.atan2(p[1] - rd[1], p[0] - rd[0]); const g = m.pie !== undefined ? mz(m.pie, m.pieB ?? m.pie, k) * R : m.gp && m.dosPies || (m.a2 && p === q.p) || m.ciclo === 'paso' ? an - Math.PI / 2 * .95 : m.a?.t > 60 && m.a.t < 100 && !m.gp ? 1.2 : .12; return hueso([p[0], p[1] + 1], [p[0] + 13 * Math.cos(g), p[1] + 2 + 13 * Math.sin(g)], 4.6, 3, c); };
  const pierna = (rd, p, c) => hueso(cad, rd, 11, 7.5, c) + hueso(rd, p, 7.2, 4.3, c) + pieDe(rd, p, c);
  const brazo = (hh, cc, mm, c) => hueso(hh, cc, 7.6, 5.6, c) + hueso(cc, mm, 5.6, 3.8, c) + disco(mm, 4.4, c === tono ? 'piel' : 'pielO');
  // hacia qué lado está el frente de cada hueso
  const flex = Math.sign((codo[0] - h[0]) * (mano[1] - codo[1]) - (codo[1] - h[1]) * (mano[0] - codo[0])) || 1;
  let mu = '';
  if (on('gluteo')) mu += `<ellipse cx="${f1(en(-3, -7)[0])}" cy="${f1(en(-3, -7)[1])}" rx="8.5" ry="9" class="${on('gluteo')}"/>`;
  if (on('cuadriceps')) mu += vientre(cad, rod, -ro, 4.5, .12, .92, 5.6, on('cuadriceps'));
  if (on('femoral')) mu += vientre(cad, rod, ro, 4.5, .18, .95, 5, on('femoral'));
  if (on('aductores')) mu += vientre(cad, rod, 0, 0, .1, .8, 4, on('aductores'));
  if (on('pantorrilla')) mu += vientre(rod, q.p, ro, 3.6, .06, .6, 4.6, on('pantorrilla'));
  let mt = ''; const el = (u, v, a, b, z) => { if (on(z)) mt += `<ellipse cx="${f1(en(u, v)[0])}" cy="${f1(en(u, v)[1])}" rx="${a}" ry="${b}" transform="rotate(${f1(q.t)} ${f1(en(u, v)[0])} ${f1(en(u, v)[1])})" class="${on(z)}"/>`; };
  el(35, 8.5, 6.5, 10, 'pecho'); el(28, -6.5, 5, 14, 'espalda'); el(46, -6, 5, 8, 'trapecio'); el(9, -6, 4.2, 9, 'lumbar'); el(16, 0, 4, 10, 'oblicuos');
  if (on('abdomen')) for (const u of [23, 14.5, 6]) el(u, 6.6, 3.8, 3.9, 'abdomen');
  let mb = '';
  if (on('biceps')) mb += vientre(h, codo, flex, 2.8, .28, .95, 4.4, on('biceps')); if (on('triceps')) mb += vientre(h, codo, -flex, 2.8, .28, .98, 4.4, on('triceps'));
  if (on('antebrazo')) mb += vientre(codo, mano, 0, 0, .05, .6, 4, on('antebrazo')); if (on('hombros')) mb += disco(h, 8.6, on('hombros'));
  const [n1, n2] = [en(52, 0), en(61, 2)], cb = en(71, 3), tr = [en(52, -7), en(50, 7), en(37, 11.5), en(20, 9), en(0, 10), en(-6, 4), en(-6, -8), en(4, -11), en(16, -8), en(32, -11.5)].map((p) => p.map(f1));
  const torso = `<path d="M${tr.map((p, i) => { const s = tr[(i + 1) % tr.length]; return `${i ? 'Q' + p + ' ' : ''}${f1((p[0] + s[0]) / 2)},${f1((p[1] + s[1]) / 2)}`; }).join('')}Q${tr[0]} ${f1((tr[0][0] + tr[1][0]) / 2)},${f1((tr[0][1] + tr[1][1]) / 2)}Z" fill="${tono}"/>`;
  const cabeza = hueso(n1, n2, 5.4, 5, tono) + `<g transform="translate(${f1(cb[0])} ${f1(cb[1])}) rotate(${f1(q.t * (m.m === 'cabeza' ? 1 : .8))})"><ellipse rx="10" ry="12" fill="${tono}"/><path d="M8,-7C4,-16 -11,-14 -10.500,2C-9,5 -6,3 -5,-3C0,-4 5,-4 8,-7Z" fill="#1b1b1e"/></g>`;
  return equipoDetras(m, P, k) + brazo([h[0] + 2, h[1]], codo2, mano2, osc) + pierna(rod2, pie2, osc) + pierna(rod, q.p, tono) + mu + torso + mt + cabeza + brazo(h, codo, mano, tono) + mb + equipoDelante(m, P);
}
// Una sola definición de colores para todas las figuras de la página.
const TINTAS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="figC" gradientUnits="userSpaceOnUse" x1="40" y1="20" x2="150" y2="190"><stop offset="0" stop-color="#c2c2c9"/><stop offset="1" stop-color="#77777f"/></linearGradient><linearGradient id="figO" gradientUnits="userSpaceOnUse" x1="40" y1="20" x2="150" y2="190"><stop offset="0" stop-color="#6a6a71"/><stop offset="1" stop-color="#44444a"/></linearGradient><radialGradient id="figM"><stop offset="0" stop-color="#d9f3ff"/><stop offset=".5" stop-color="#4fb8f7"/><stop offset="1" stop-color="#1b78cc"/></radialGradient></defs></svg>`;
// Músculos que trabaja un ejercicio, a partir de su texto; el primero es el principal.
const BUSCA_ZONA = [['pecho', /pectoral/], ['espalda', /dorsal|romboides/], ['trapecio', /trapecio/], ['lumbar', /espalda baja|lumbar/], ['hombros', /hombro|deltoide/], ['biceps', /bíceps/], ['triceps', /tríceps/], ['antebrazo', /antebrazo/], ['oblicuos', /oblicuo/], ['abdomen', /abdom/], ['cuadriceps', /cuádriceps|pierna/], ['gluteo', /glúteo/], ['femoral', /femoral/], ['aductores', /aductor/], ['pantorrilla', /pantorrilla|gemelos|sóleo/]];
function zonasDe(e) {
  const r = []; for (const x of String(e.musculos || '').toLowerCase().split(',')) for (const [z, re] of BUSCA_ZONA) if (re.test(x) && !r.includes(z)) r.push(z);
  if (/cuerpo completo/i.test(e.musculos)) r.push('cuadriceps', 'gluteo', 'espalda');
  return r.length ? r : ZONAS[e.grupo] ? [e.grupo] : [];
}
