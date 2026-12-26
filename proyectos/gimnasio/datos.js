// Base de datos: grupos, ejercicios, rutinas, protocolos y gasto calórico.
// Los id NO se cambian: los registros guardados apuntan a ellos.

const GRUPOS = {
  pecho: 'Pecho', espalda: 'Espalda', hombros: 'Hombros', biceps: 'Bíceps', triceps: 'Tríceps',
  cuadriceps: 'Cuádriceps', gluteo: 'Glúteo y femoral', pantorrilla: 'Pantorrilla',
  abdomen: 'Abdomen', cardio: 'Cardio',
};
const EQUIPOS = {
  maquina: 'Máquina', polea: 'Polea', barra: 'Barra', mancuerna: 'Mancuernas', cuerpo: 'Peso corporal', cardio: 'Cardio',
};
// Qué se anota: peso = peso y repeticiones · cuerpo = repeticiones (peso opcional)
// asistida = el peso es ayuda (menos es mejor) · tiempo = segundos · cardio = minutos
const TIPOS = {
  peso: 'Peso y repeticiones', cuerpo: 'Repeticiones', asistida: 'Con ayuda de la máquina',
  tiempo: 'Segundos', cardio: 'Minutos y calorías',
};

// [id, nombre, grupo, equipo, tipo, músculos, cómo se hace]
const CATALOGO = [
  ['press-pecho-maquina', 'Press de pecho en máquina', 'pecho', 'maquina', 'peso', 'Pectoral, tríceps, hombro anterior', 'Ajusta el asiento para que los agarres queden a media altura del pecho. Empuja sin despegar la espalda.'],
  ['press-inclinado-maquina', 'Press inclinado en máquina', 'pecho', 'maquina', 'peso', 'Pectoral superior, hombro anterior', 'Agarres a la altura de la parte alta del pecho. Baja controlado.'],
  ['pec-deck', 'Aperturas en máquina (pec deck)', 'pecho', 'maquina', 'peso', 'Pectoral', 'Codos apenas flexionados y a la altura del hombro. Junta las manos sin golpear los brazos de la máquina.'],
  ['cruce-poleas', 'Cruce de poleas', 'pecho', 'polea', 'peso', 'Pectoral', 'Un pie adelante, tronco firme. Anota el peso de un solo lado.'],
  ['press-banca', 'Press de banca con barra', 'pecho', 'barra', 'peso', 'Pectoral, tríceps, hombro anterior', 'Pies firmes y omóplatos juntos. Anota barra más discos. Pide ayuda si vas pesado.'],
  ['press-inclinado-mancuernas', 'Press inclinado con mancuernas', 'pecho', 'mancuerna', 'peso', 'Pectoral superior, tríceps', 'Banco a unos 30 grados. Anota el peso de una mancuerna.'],
  ['press-smith', 'Press en máquina Smith', 'pecho', 'maquina', 'peso', 'Pectoral, tríceps', 'La barra baja a la mitad del pecho. Gira las muñecas para enganchar al terminar.'],
  ['flexiones', 'Flexiones de pecho', 'pecho', 'cuerpo', 'cuerpo', 'Pectoral, tríceps, abdomen', 'Cuerpo en línea recta de la cabeza a los talones.'],

  ['jalon-pecho', 'Jalón al pecho', 'espalda', 'polea', 'peso', 'Dorsal ancho, bíceps', 'Muslos fijos bajo el rodillo. Lleva la barra a la parte alta del pecho, nunca tras la nuca.'],
  ['remo-sentado-polea', 'Remo sentado en polea', 'espalda', 'polea', 'peso', 'Dorsal, romboides, trapecio medio', 'Espalda recta. Lleva el agarre al ombligo y junta los omóplatos.'],
  ['remo-maquina', 'Remo en máquina', 'espalda', 'maquina', 'peso', 'Dorsal, romboides', 'Pecho apoyado en la almohadilla. Tira con los codos, no con las manos.'],
  ['remo-barra-t', 'Remo en barra T', 'espalda', 'maquina', 'peso', 'Dorsal, romboides, trapecio', 'Espalda neutra todo el recorrido. Anota solo los discos.'],
  ['dominadas-asistidas', 'Dominadas asistidas', 'espalda', 'maquina', 'asistida', 'Dorsal ancho, bíceps', 'El peso que eliges te ayuda a subir: cuanto menos pongas, más fuerza haces tú.'],
  ['dominadas', 'Dominadas', 'espalda', 'cuerpo', 'cuerpo', 'Dorsal ancho, bíceps', 'Empieza con los brazos extendidos y sube hasta pasar la barbilla.'],
  ['pullover-polea', 'Pullover en polea', 'espalda', 'polea', 'peso', 'Dorsal ancho', 'Brazos casi rectos. Baja la barra hasta los muslos.'],
  ['remo-mancuerna', 'Remo con mancuerna', 'espalda', 'mancuerna', 'peso', 'Dorsal, romboides', 'Rodilla y mano apoyadas en el banco. Anota repeticiones por lado.'],
  ['extension-lumbar', 'Extensión lumbar', 'espalda', 'maquina', 'cuerpo', 'Espalda baja, glúteo', 'Sube hasta quedar en línea recta, sin arquear de más.'],

  ['press-hombro-maquina', 'Press de hombro en máquina', 'hombros', 'maquina', 'peso', 'Hombro, tríceps', 'Agarres a la altura de las orejas al empezar. Espalda pegada al respaldo.'],
  ['press-hombro-mancuernas', 'Press de hombro con mancuernas', 'hombros', 'mancuerna', 'peso', 'Hombro, tríceps', 'Anota el peso de una mancuerna.'],
  ['elevacion-lateral', 'Elevaciones laterales', 'hombros', 'mancuerna', 'peso', 'Hombro lateral', 'Sube hasta la altura del hombro con los codos algo flexionados.'],
  ['elevacion-lateral-maquina', 'Elevación lateral en máquina', 'hombros', 'maquina', 'peso', 'Hombro lateral', 'Empuja con los codos, no con las manos.'],
  ['deltoide-posterior', 'Deltoide posterior en máquina', 'hombros', 'maquina', 'peso', 'Hombro posterior, romboides', 'Es el pec deck mirando al respaldo. Abre los brazos hacia atrás.'],
  ['face-pull', 'Jalón a la cara (face pull)', 'hombros', 'polea', 'peso', 'Hombro posterior, trapecio', 'Polea a la altura de la cara con cuerda. Separa las manos al llegar.'],

  ['curl-maquina', 'Curl de bíceps en máquina', 'biceps', 'maquina', 'peso', 'Bíceps', 'Axilas apoyadas en la almohadilla. Baja sin soltar de golpe.'],
  ['curl-polea', 'Curl de bíceps en polea', 'biceps', 'polea', 'peso', 'Bíceps', 'Codos quietos junto al cuerpo.'],
  ['curl-barra', 'Curl con barra', 'biceps', 'barra', 'peso', 'Bíceps', 'Sin balancear el tronco. Anota barra más discos.'],
  ['curl-mancuernas', 'Curl con mancuernas', 'biceps', 'mancuerna', 'peso', 'Bíceps', 'Anota el peso de una mancuerna y las repeticiones por brazo.'],
  ['curl-martillo', 'Curl martillo', 'biceps', 'mancuerna', 'peso', 'Bíceps, antebrazo', 'Palmas mirándose durante todo el recorrido.'],

  ['extension-triceps-polea', 'Extensión de tríceps en polea', 'triceps', 'polea', 'peso', 'Tríceps', 'Codos pegados al cuerpo. Extiende del todo abajo.'],
  ['triceps-maquina', 'Tríceps en máquina', 'triceps', 'maquina', 'peso', 'Tríceps', 'Codos apoyados y fijos.'],
  ['fondos-maquina', 'Fondos en máquina', 'triceps', 'maquina', 'peso', 'Tríceps, pectoral inferior', 'Empuja hacia abajo con el tronco erguido.'],
  ['fondos-asistidos', 'Fondos asistidos', 'triceps', 'maquina', 'asistida', 'Tríceps, pectoral inferior', 'El peso que eliges te ayuda: menos peso es más esfuerzo.'],
  ['copa-mancuerna', 'Copa con mancuerna', 'triceps', 'mancuerna', 'peso', 'Tríceps', 'Mancuerna con las dos manos detrás de la cabeza, codos hacia arriba.'],

  ['prensa', 'Prensa de piernas', 'cuadriceps', 'maquina', 'peso', 'Cuádriceps, glúteo', 'Baja sin que la cadera se despegue del asiento. No bloquees las rodillas arriba. Anota solo los discos.'],
  ['extension-cuadriceps', 'Extensión de cuádriceps', 'cuadriceps', 'maquina', 'peso', 'Cuádriceps', 'La rodilla coincide con el eje de la máquina. Rodillo sobre el empeine.'],
  ['sentadilla-hack', 'Sentadilla hack', 'cuadriceps', 'maquina', 'peso', 'Cuádriceps, glúteo', 'Espalda y cadera apoyadas todo el tiempo.'],
  ['sentadilla', 'Sentadilla con barra', 'cuadriceps', 'barra', 'peso', 'Cuádriceps, glúteo, espalda baja', 'Usa los topes de seguridad. Anota barra más discos.'],
  ['sentadilla-smith', 'Sentadilla en Smith', 'cuadriceps', 'maquina', 'peso', 'Cuádriceps, glúteo', 'Pies un poco adelante de la barra.'],
  ['zancadas', 'Zancadas', 'cuadriceps', 'mancuerna', 'peso', 'Cuádriceps, glúteo', 'Anota el peso de una mancuerna y las repeticiones por pierna.'],

  ['curl-femoral-acostado', 'Curl femoral acostado', 'gluteo', 'maquina', 'peso', 'Femoral', 'Rodillo justo encima del talón. La cadera no se levanta.'],
  ['curl-femoral-sentado', 'Curl femoral sentado', 'gluteo', 'maquina', 'peso', 'Femoral', 'La rodilla coincide con el eje de la máquina.'],
  ['abductores', 'Abductores (abrir)', 'gluteo', 'maquina', 'peso', 'Glúteo medio', 'Abre controlado y no dejes que el peso cierre de golpe.'],
  ['aductores', 'Aductores (cerrar)', 'gluteo', 'maquina', 'peso', 'Aductores', 'Empieza con una apertura cómoda.'],
  ['patada-gluteo', 'Patada de glúteo', 'gluteo', 'maquina', 'peso', 'Glúteo mayor', 'Anota las repeticiones por pierna.'],
  ['empuje-cadera', 'Empuje de cadera (hip thrust)', 'gluteo', 'maquina', 'peso', 'Glúteo mayor, femoral', 'Mentón abajo y costillas cerradas. Aprieta un segundo arriba.'],
  ['peso-muerto-rumano', 'Peso muerto rumano', 'gluteo', 'barra', 'peso', 'Femoral, glúteo, espalda baja', 'Cadera hacia atrás con la barra pegada a las piernas.'],

  ['pantorrilla-pie', 'Pantorrilla de pie', 'pantorrilla', 'maquina', 'peso', 'Gemelos', 'Baja el talón del todo y sube a la punta.'],
  ['pantorrilla-sentado', 'Pantorrilla sentado', 'pantorrilla', 'maquina', 'peso', 'Sóleo', 'Almohadilla sobre los muslos, cerca de la rodilla.'],
  ['pantorrilla-prensa', 'Pantorrilla en prensa', 'pantorrilla', 'maquina', 'peso', 'Gemelos', 'Solo la punta del pie en la plataforma y los seguros puestos.'],

  ['abdominales', 'Abdominales (crunch)', 'abdomen', 'cuerpo', 'cuerpo', 'Recto abdominal', 'Despega los omóplatos sin jalar el cuello.'],
  ['abdominal-maquina', 'Abdominales en máquina', 'abdomen', 'maquina', 'peso', 'Recto abdominal', 'Enrolla el tronco; no empujes con los brazos.'],
  ['abdominal-polea', 'Abdominales en polea', 'abdomen', 'polea', 'peso', 'Recto abdominal', 'De rodillas, lleva los codos hacia los muslos.'],
  ['elevacion-piernas', 'Elevación de piernas', 'abdomen', 'cuerpo', 'cuerpo', 'Abdomen inferior, flexores de cadera', 'Sube la pelvis al final, sin balancearte.'],
  ['oblicuos', 'Abdominales oblicuos', 'abdomen', 'cuerpo', 'cuerpo', 'Oblicuos', 'Anota las repeticiones por lado.'],
  ['rotacion-torso', 'Rotación de torso en máquina', 'abdomen', 'maquina', 'peso', 'Oblicuos', 'Movimiento lento y corto. Anota las repeticiones por lado.'],
  ['plancha', 'Plancha', 'abdomen', 'cuerpo', 'tiempo', 'Abdomen completo', 'Codos bajo los hombros y cadera alineada.'],

  ['caminadora', 'Caminadora', 'cardio', 'cardio', 'cardio', 'Piernas, corazón', 'Engancha la llave de seguridad. Guarda un tramo por cada ritmo: caminando, trotando o corriendo.'],
  ['eliptica', 'Elíptica', 'cardio', 'cardio', 'cardio', 'Cuerpo completo', 'Talones apoyados y tronco erguido.'],
  ['bicicleta', 'Bicicleta estática', 'cardio', 'cardio', 'cardio', 'Piernas, corazón', 'Sillín a la altura de la cadera.'],
  ['escaladora', 'Escaladora', 'cardio', 'cardio', 'cardio', 'Glúteo, piernas', 'No cargues el peso en los brazos.'],
  ['remo-cardio', 'Máquina de remo (cardio)', 'cardio', 'cardio', 'cardio', 'Cuerpo completo', 'Primero empujan las piernas, luego el tronco y al final los brazos.'],
  ['lazo', 'Saltar lazo', 'cardio', 'cardio', 'cardio', 'Pantorrilla, corazón', 'Saltos bajos, girando con las muñecas.'],

  // Sesiones que se anotan desde el calendario, no desde la lista de máquinas.
  ['gimnasio', 'Gimnasio', 'cardio', 'cardio', 'sesion', '', ''],
  ['trote', 'Trote', 'cardio', 'cardio', 'cardio', 'Piernas, pantorrilla', 'Empieza suave cinco minutos. Pasos cortos y hombros sueltos.'],
  ['skate', 'Skate', 'cardio', 'cardio', 'cardio', 'Piernas, glúteo, pantorrilla', 'Rodillas flexionadas y peso al centro de la tabla.'],
].map(([id, nombre, grupo, equipo, tipo, musculos, tecnica]) => ({ id, nombre, grupo, equipo, tipo, musculos, tecnica }));

// Tipos de día para el calendario. El color identifica siempre a la misma actividad.
const ACTIVIDADES = {
  gimnasio: { nombre: 'Gimnasio', hecho: 'Fui al gimnasio', color: 'var(--azul)', lugares: [] },
  trote: { nombre: 'Trote', hecho: 'Salí a trotar', color: 'var(--naranja)', lugares: ['Calle', 'Cancha', 'Pista', 'Parque'] },
  skate: { nombre: 'Skate', hecho: 'Monté skate', color: 'var(--verde)', lugares: ['Skatepark', 'Calle', 'Parque'] },
};

const RUTINAS = {
  completoA: ['Cuerpo completo A', ['caminadora', 'prensa', 'press-pecho-maquina', 'jalon-pecho', 'press-hombro-maquina', 'abdominales']],
  completoB: ['Cuerpo completo B', ['caminadora', 'curl-femoral-sentado', 'remo-sentado-polea', 'press-inclinado-maquina', 'extension-cuadriceps', 'plancha']],
  empuje: ['Empuje', ['press-pecho-maquina', 'press-inclinado-maquina', 'pec-deck', 'press-hombro-maquina', 'extension-triceps-polea']],
  tiron: ['Tirón', ['jalon-pecho', 'remo-sentado-polea', 'remo-maquina', 'deltoide-posterior', 'curl-maquina']],
  pierna: ['Pierna y abdomen', ['prensa', 'extension-cuadriceps', 'curl-femoral-acostado', 'pantorrilla-pie', 'abdominales']],
};

// reps = rango práctico de trabajo; series por semana y carga salen de las guías citadas en la pestaña Guía.
const METAS = {
  empezar: { nombre: 'Empezar', reps: [10, 15], series: 2, texto: 'Aprender el movimiento y crear el hábito.' },
  musculo: { nombre: 'Ganar músculo', reps: [8, 12], series: 3, texto: 'Sumar unas 10 series por músculo cada semana.' },
  fuerza: { nombre: 'Ganar fuerza', reps: [5, 8], series: 3, texto: 'Cargas altas, cerca del 80 % de tu máximo.' },
};
const SERIES_SEMANA = 10, CARDIO_SEMANA = 150;

// MET del 2024 Adult Compendium of Physical Activities. [desde mph, MET]
const MET_CAMINAR = [[0, 2.1], [1, 2.3], [1.2, 2.8], [2, 3.0], [2.5, 3.5], [3, 3.8], [3.5, 4.8], [4, 5.8], [4.5, 6.8], [5, 8.3]];
const MET_CORRER = [[0, 6.5], [4.3, 7.8], [5, 8.5], [5.5, 9.0], [6, 9.3], [6.7, 10.5], [7, 11.0], [7.5, 11.8], [8, 12.0], [8.6, 12.5], [9, 13.0], [9.3, 14.8]];
// por esfuerzo: suave, moderado, fuerte
const MET_ESFUERZO = {
  eliptica: [5.0, 5.0, 9.0], bicicleta: [4.0, 6.0, 8.0], escaladora: [9.3, 9.3, 9.3],
  'remo-cardio': [5.0, 5.0, 7.5], lazo: [9.0, 11.0, 11.0],
  skate: [5.0, 5.0, 6.0],
};
