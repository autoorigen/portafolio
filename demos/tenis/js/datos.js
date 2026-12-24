// CATÁLOGO: 3 marcas y 3 modelos de cada una.
//
// precio: null = "Precio por confirmar": lo da el proveedor al responder el pedido. Cuando haya lista de precios, poner el número.
// colores: nombre, fondo (color de la página) y `m` (colores de cada pieza en el modelo 3D).
//   Si cambia `m`, volver a sacar las imágenes: node pruebas/imagenes3d.mjs
// foto: foto real de referencia con su licencia. Reemplazar por fotos propias o del proveedor.
// Los colores son combinaciones conocidas de cada modelo; hay que confirmar cuáles trae el proveedor.
window.LINEAS = [
  { id: "adidas", nombre: "Adidas", letra: "Anton", frase: "Tres franjas a cada lado y siluetas que nacieron en canchas de verdad." },
  { id: "nike", nombre: "Nike", letra: "Faster One", frase: "Del baloncesto y la pista a la calle." },
  { id: "puma", nombre: "Puma", letra: "Rubik Mono One", frase: "Gamuza, perfil bajo y una franja curva que se reconoce de lejos." },
];

const TALLAS = [35, 36, 37, 38, 39, 40, 41, 42, 43, 44];
const B = "#f7f6f2", N = "#17171a";

window.PRODUCTOS = [
  { id: "superstar", linea: "adidas", nombre: "Superstar", precio: null, tallas: TALLAS,
    resumen: "El de la puntera de concha. Cuero, tres franjas y una suela que aguanta todo.",
    idea: "Nació para el baloncesto. La punta de caucho protegía los dedos de los pisotones y terminó siendo su firma. Después lo adoptó el hip hop, con Run-D.M.C. a la cabeza, y pasó de la cancha a la calle.",
    fijate: "En la concha: los nervios se abren en abanico desde el empeine y se van perdiendo antes de llegar a la suela.",
    ficha: { Corte: "Cuero", Puntera: "Caucho con nervios", Suela: "Caja de caucho cosida", Dibujo: "Espiga", Perfil: "Bajo" },
    cuidado: "Paño húmedo para el cuero y cepillo de dientes con jabón para la concha.",
    foto: { archivo: "superstar.webp", autor: "Yahoo! Blog", licencia: "CC BY 2.0", enlace: "https://commons.wikimedia.org/wiki/File:Adidas_Superstar_shoes_pair.jpg" },
    colores: [
      { nombre: "Blanco y negro", fondo: "#ff5f45", m: { base: B, forro: "#f1efe9", concha: "#f4f2ea", franjas: N, hilo: "#deddd6", cordon: "#fbfaf6", suela: "#f3f0e6" } },
      { nombre: "Negro y blanco", fondo: "#ffdf4d", m: { base: "#1a1a1d", forro: "#232326", concha: "#f4f2ea", franjas: B, hilo: "#3a3a3f", cordon: "#1c1c1f", suela: "#f3f0e6" } }] },
  { id: "samba", linea: "adidas", nombre: "Samba", precio: null, tallas: TALLAS,
    resumen: "Bajito, de cuero suave, con punta de gamuza y suela de goma color caramelo.",
    idea: "Se hizo hacia 1950 para jugar fútbol en canchas heladas y resbalosas; por eso la suela de goma y la punta reforzada. Luego pasó al fútbol de salón y de ahí a la calle.",
    fijate: "En la T de gamuza: cubre la punta y sube por el centro hasta los cordones.",
    ficha: { Corte: "Cuero", Puntera: "Gamuza en forma de T", Suela: "Goma de caucho", Dibujo: "Liso con agarre", Perfil: "Muy bajo" },
    cuidado: "Cepillo seco en la gamuza y paño húmedo en el cuero. No mojar la punta.",
    foto: { archivo: "samba.webp", autor: "LeDroider", licencia: "CC0", enlace: "https://commons.wikimedia.org/wiki/File:Adidas_Samba_OG.jpg" },
    colores: [
      { nombre: "Blanco y negro", fondo: "#2fd18a", m: { base: B, forro: "#eeeae0", punta: "#b9b0a6", franjas: N, hilo: "#d9d5cc", etiqueta: "#1d3f9c", cordon: "#faf9f5", suela: "#8a5a35" } },
      { nombre: "Negro y blanco", fondo: "#ff9ecb", m: { base: "#1b1b1e", forro: "#232326", punta: "#4a4a4e", franjas: B, hilo: "#3a3a3f", etiqueta: "#1d3f9c", cordon: "#1c1c1f", suela: "#8a5a35" } }] },
  { id: "stansmith", linea: "adidas", nombre: "Stan Smith", precio: null, tallas: TALLAS,
    resumen: "Blanco, limpio y sin franjas pintadas: son agujeritos en el cuero.",
    idea: "Es un tenis de tenis, el deporte. Se desarrolló a mediados de los 60 con el francés Robert Haillet y después tomó el nombre del estadounidense Stan Smith. Su gracia es lo poco que tiene.",
    fijate: "En el costado: las tres franjas están hechas con filas de perforaciones que dejan respirar el pie.",
    ficha: { Corte: "Cuero liso", Detalle: "Talón de color", Suela: "Caja de caucho cosida", Dibujo: "Puntos", Perfil: "Bajo" },
    cuidado: "Paño húmedo apenas se ensucien. El blanco se conserva si no se deja secar la mancha.",
    foto: { archivo: "stansmith.webp", autor: "Blunt.", licencia: "CC BY-SA 3.0", enlace: "https://commons.wikimedia.org/wiki/File:Adidas_Stan_Smith_wht-blk.jpg" },
    colores: [
      { nombre: "Blanco y verde", fondo: "#ffb3d1", m: { base: "#f8f7f3", forro: "#f3f1ea", talon: "#0c6b45", hilo: "#e2e0d8", cordon: "#ffffff", suela: "#f4f2ea" } },
      { nombre: "Blanco y azul", fondo: "#ffd23f", m: { base: "#f8f7f3", forro: "#f3f1ea", talon: "#1c2f6b", hilo: "#e2e0d8", cordon: "#ffffff", suela: "#f4f2ea" } }] },

  { id: "airforce", linea: "nike", nombre: "Air Force 1", precio: null, tallas: TALLAS,
    resumen: "Suela gruesa, puntera perforada y muchas piezas de cuero cosidas una sobre otra.",
    idea: "Lo diseñó Bruce Kilgore y salió en 1982. Fue el primer tenis de baloncesto de Nike con cápsula de aire en la suela. Todo blanco se volvió uniforme de ciudad.",
    fijate: "En las capas: puntera, costado, logo, ojalera y talón son piezas distintas, con doble costura.",
    ficha: { Corte: "Cuero por piezas", Puntera: "Perforada", Entresuela: "Espuma con cápsula de aire", Suela: "Caja de caucho cosida", Perfil: "Bajo, de suela alta" },
    cuidado: "Limpia primero la suela y después el cuero, con paños distintos.",
    foto: { archivo: "airforce.webp", autor: "HI 622", licencia: "CC BY-SA 4.0", enlace: "https://commons.wikimedia.org/wiki/File:Nike_air_Force_1_white_on_white.jpg" },
    colores: [
      { nombre: "Todo blanco", fondo: "#2e7bff", m: { base: "#f7f7f5", panel: "#f9f9f7", logo: "#fafaf8", forro: "#f1f1ee", hilo: "#d6d6d2", hueco: "#777777", cordon: "#ffffff", suela: "#f6f6f3", piso: "#efefea" } },
      { nombre: "Todo negro", fondo: "#ff9430", m: { base: "#1a1a1d", panel: "#1d1d20", logo: "#1f1f22", forro: "#232326", hilo: "#3b3b40", hueco: "#000000", cordon: "#1c1c1f", suela: "#1b1b1e", piso: "#19191b" } }] },
  { id: "dunk", linea: "nike", nombre: "Dunk Low", precio: null, tallas: TALLAS,
    resumen: "Dos colores en bloques. Fácil de reconocer y fácil de combinar.",
    idea: "Salió en 1985 con los colores de equipos universitarios de baloncesto de Estados Unidos. Los patinadores lo hicieron suyo por la suela plana y el cuero resistente.",
    fijate: "En cómo se reparte el color: el tono fuerte va en punta, ojalera, logo y talón; el claro queda en el centro.",
    ficha: { Corte: "Cuero por piezas", Puntera: "Perforada", Suela: "Caja de caucho cosida", Dibujo: "Con punto de giro", Perfil: "Bajo" },
    cuidado: "Paño apenas húmedo. Cuida que el color oscuro no manche el claro.",
    colores: [
      { nombre: "Blanco y negro", fondo: "#ffd83a", m: { base: "#f4f3ef", panel: N, forro: "#f4f3ef", hilo: "#3a3a3f", hueco: "#444444", cordon: "#f7f7f4", suela: "#f6f5f0", piso: N } },
      { nombre: "Blanco y verde", fondo: "#ff8fc0", m: { base: "#f4f3ef", panel: "#0b6b48", forro: "#f4f3ef", hilo: "#2d8a68", hueco: "#444444", cordon: "#f7f7f4", suela: "#f6f5f0", piso: "#0b6b48" } }] },
  { id: "cortez", linea: "nike", nombre: "Cortez", precio: null, tallas: TALLAS,
    resumen: "Cuña de espuma con línea de color y el logo grande al lado.",
    idea: "Es de 1972 y viene de las ideas de Bill Bowerman, entrenador de atletismo y cofundador de Nike. Se hizo para correr distancias largas con más amortiguación en el talón.",
    fijate: "En la cuña: es más alta atrás que adelante y la línea de color la recorre completa.",
    ficha: { Corte: "Cuero", Entresuela: "Espuma en cuña", Suela: "Caucho", Dibujo: "Espiga", Perfil: "Bajo, con talón alto" },
    cuidado: "Paño húmedo. La espuma se limpia con cepillo suave.",
    colores: [
      { nombre: "Blanco, rojo y azul", fondo: "#8edcff", m: { base: B, logo: "#c8202f", talon: "#1f3fa8", linea: "#1f3fa8", forro: "#efede6", hilo: "#dedcd4", cordon: "#ffffff", suela: "#f7f6f2", piso: "#1c1c1f" } },
      { nombre: "Negro y blanco", fondo: "#4fe0cf", m: { base: "#1b1b1e", logo: B, talon: B, linea: "#1b1b1e", forro: "#232326", hilo: "#8a8a8e", cordon: "#1c1c1f", suela: "#f7f6f2", piso: "#1c1c1f" } }] },

  { id: "suede", linea: "puma", nombre: "Suede", precio: null, tallas: TALLAS,
    resumen: "Gamuza de arriba abajo y la franja curva en contraste.",
    idea: "Se conoce desde finales de los 60 como tenis de baloncesto. En los 70 y 80 lo adoptaron los bailarines de breakdance de Nueva York, y ahí se quedó en la cultura de la calle.",
    fijate: "En la gamuza: cambia de tono cuando le pasas la mano, según hacia dónde quede el pelo.",
    ficha: { Corte: "Gamuza", Franja: "Cuero o sintético, con triple costura", Suela: "Caja de caucho", Perfil: "Bajo" },
    cuidado: "Cepillo para gamuza, siempre en seco. Evita la lluvia.",
    foto: { archivo: "suede.webp", autor: "LeDroider", licencia: "CC0", enlace: "https://commons.wikimedia.org/wiki/File:Puma_Suede.jpg" },
    colores: [
      { nombre: "Negro y crema", fondo: "#ff9430", m: { base: "#1c1c20", franja: "#e9e2d5", cuello: "#f2eee4", forro: "#ece7db", hilo: "#38383e", cordon: "#1a1a1d", suela: "#f1ede2" } },
      { nombre: "Rojo y blanco", fondo: "#8edcff", m: { base: "#b51d2c", franja: "#f4f1e9", cuello: "#f4f1e9", forro: "#f0ece2", hilo: "#8d1622", cordon: "#b51d2c", suela: "#f4f1e8" } }] },
  { id: "palermo", linea: "puma", nombre: "Palermo", precio: null, tallas: TALLAS,
    resumen: "Gamuza de color vivo, franja clara y suela de goma. Pura tribuna.",
    idea: "Viene de la herencia futbolera de Puma: un tenis de gradería, de los que se usan para ir al estadio. La punta en T y la suela de goma son de esa familia.",
    fijate: "En el contraste: la ojalera y la franja van en cuero claro sobre la gamuza de color.",
    ficha: { Corte: "Gamuza", Puntera: "Gamuza en forma de T", Franja: "Cuero o sintético", Suela: "Goma de caucho", Perfil: "Muy bajo" },
    cuidado: "Cepillo seco. Si se mojan, déjalos secar a la sombra con papel adentro.",
    colores: [
      { nombre: "Verde y crema", fondo: "#ff9ecb", m: { base: "#0f7a52", franja: "#f2efe4", forro: "#f2efe4", hilo: "#0b5a3c", cordon: "#f5f3ea", suela: "#b8793f" } },
      { nombre: "Azul y blanco", fondo: "#ffd23f", m: { base: "#2456c4", franja: "#f4f2ec", forro: "#f4f2ec", hilo: "#1b429a", cordon: "#f7f6f1", suela: "#b8793f" } }] },
  { id: "speedcat", linea: "puma", nombre: "Speedcat", precio: null, tallas: TALLAS,
    resumen: "Delgado, bajito y con el talón redondo de los zapatos de piloto.",
    idea: "Está inspirado en las carreras de carros. La suela es muy delgada para sentir los pedales y el caucho sube por el talón para apoyar el pie al manejar.",
    fijate: "En el talón: la suela no termina en el piso, se curva y sube por atrás.",
    ficha: { Corte: "Gamuza", Franja: "Cuero o sintético acolchado", Suela: "Caucho delgado que sube al talón", Perfil: "El más bajo de todos" },
    cuidado: "Cepillo seco. La suela es delgada: mejor no usarlos en trochas.",
    foto: { archivo: "speedcat.webp", autor: "LeDroider", licencia: "CC0", enlace: "https://commons.wikimedia.org/wiki/File:Puma_Speedcat.jpg" },
    colores: [
      { nombre: "Rojo y crema", fondo: "#2fd6c8", m: { base: "#d8262a", franja: "#f3ecd9", forro: "#c01f24", hilo: "#a81a1e", cordon: "#d8262a", suela: "#19191b" } },
      { nombre: "Negro y blanco", fondo: "#ff5f45", m: { base: "#1c1c20", franja: "#f4f2ec", forro: "#232326", hilo: "#3a3a3f", cordon: "#1c1c1f", suela: "#19191b" } }] },
];

window.producto = (id) => PRODUCTOS.find((p) => p.id === id);
window.linea = (id) => LINEAS.find((l) => l.id === id);
window.textoPrecio = (p) => (p.precio == null ? "Precio por confirmar" : pesos(p.precio));
