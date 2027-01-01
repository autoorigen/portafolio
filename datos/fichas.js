// FICHA DE CADA PROYECTO: lo que se despliega al hacer clic. La clave es el nombre exacto en proyectos.js
// etapa: 0 idea, 1 demo o prueba, 2 en uso o en línea, 3 crecimiento · sigue: los próximos tres pasos
// contiene: módulos o secciones · innova: [título, explicación] · caps: [imagen, pie] · vivo: lo que se usa dentro de la ficha; el primero se abre solo
// video (opcional): {t: texto del botón, src: 'videos/x.mp4', poster: 'videos/x.webp', pie: frase corta}; si existe, la ficha abre con el video. Para varios, una lista: [{...}, {...}]
window.FICHAS = {
  'Suave Lirio': {
    etapa:2, sigue:['Corregir textos y nombres de productos','Combos por rutina y por temporada','Reseñas de clientes y venta desde redes'],
    contiene:['Catálogo separado en rutina de día y rutina de noche','Precios en pesos, promociones y envío gratis por monto','Carrito y pago con WooCommerce','Contacto por WhatsApp y formulario','Políticas y control de cookies'],
    innova:[['Compra por rutina','El catálogo se ordena por el momento de uso, no solo por tipo de producto.'],['Decisiones documentadas','Auditorías, lista de cambios y registro de decisiones para saber por qué se hizo cada cosa.']],
    caps:[['suavelirio','Portada de la tienda']],
    vivo:[['Probar la compra por rutina','simulaciones/index.html#suavelirio']]},
  'La Tienda del Discípulo': {
    etapa:2, sigue:['Aprobar el rediseño con el autor','Pasar la biblioteca a la tienda real','Videos cortos de las conferencias'],
    contiene:['Tienda actual: libros en PDF y en físico, inventario y moneda','Pagos con Mercado Pago y PayPal','Demo nueva: biblioteca, autores, conferencias y galería','Ficha por libro'],
    innova:[['La tienda como biblioteca','La propuesta invita a recorrer estantes y abrir cada obra, en lugar de mostrar una lista de productos.'],['Pagos revisados por capas','Cuenta, plugin, configuración y datos de la orden se prueban por separado para encontrar la falla.']],
    caps:[['discipulo','Propuesta de rediseño']],
    vivo:[['Recorrer el estante','simulaciones/index.html#discipulo']]},
  'Autoorigen': {
    etapa:2, sigue:['Más vehículos con ficha completa','Agenda de citas conectada al taller','Academia con videos propios'],
    contiene:['Portada con giro 3D de un vehículo','Vehículos en venta con fotos, ficha, pendientes e historial de arreglos','Ocho servicios del taller','Historia de la marca','Contacto y WhatsApp por vehículo'],
    innova:[['Del celular a la web en una carpeta','Las fotos y los datos se dejan en una carpeta y una herramienta en Python arma la publicación.'],['Transparencia en cada carro','La ficha dice qué se arregló y qué está pendiente.'],['Placas cubiertas','Las fotos se publican con un tapaplacas de la marca.']],
    caps:[['autoorigen','Portada con vehículo destacado'],['autoorigen-2','Vehículos disponibles']],
    vivo:[['Inspeccionar un vehículo','simulaciones/index.html#autoorigen']]},
  'Revê Velas y Aromas': {
    etapa:1, sigue:['Publicarla en su propia dirección','Fotos de las piezas que faltan','Conectar el panel del negocio con el inventario'],
    contiene:['Catálogo por colecciones, con precios y ficha por pieza','Ocho aromas disponibles','Calendario de temporadas','Encargos por cantidad para empresas','Pedido por WhatsApp con el producto ya escrito'],
    innova:[['La vela se enciende','La portada tiene una llama animada con brasas, para que la luz sea lo primero que se siente.'],['Segunda vida','Una sección muestra cómo el recipiente se vuelve matera cuando se acaba la vela.'],['Negocio y vitrina separados','El panel de ventas, recetas e inventario es privado y no se publica con la página.']],
    caps:[['reve','Portada con la llama animada'],['reve-2','Catálogo por colecciones'],['reve-3','Segunda vida de los recipientes']],
    vivo:[['Recorrer la página','demos/reve/index.html']]},
  'Carolo Distribuidora': {
    etapa:1, sigue:['Fotos y precios reales','Pagos y envíos conectados','Más categorías en la tienda 3D'],
    contiene:['Cinco líneas de negocio con colores y tallas','Descuentos por docena, 100 y 1.000 unidades','Cotización para mayoristas','Carrito con barra hacia el envío gratis','Pago en tres pasos con guía de envío simulada','Recorrido 3D de la tienda'],
    innova:[['Tienda física en 3D','Se entra por la fachada y la cámara lleva a cada categoría en los dos pisos.'],['Precio que baja solo','El descuento suma todos los colores y tallas del mismo producto.'],['El producto cambia de color','Las ilustraciones se repintan al tocar cada burbuja.']],
    caps:[['carolo-3','Recorrido 3D por los dos pisos'],['carolo','Portada'],['carolo-2','Productos con colores y tallas']],
    vivo:[['Entrar a la tienda 3D','demos/carolo/experiencia-3d/index.html'],['Probar el carrito','demos/carolo/index.html']]},
  'CarVegas': {
    etapa:1, sigue:['Usuarios y contraseñas con servidor propio','Medidas y distribución reales del local','Precios y existencias de la tienda'],
    contiene:['Historia por capítulos que recorre el taller en 3D, con caminata libre y plano','Módulos de alineación y balanceo, llantas y rines, frenos, suspensión, lubricación, motor, escáner, baterías y pintura','Carro que entra, pasa por recepción y se parquea','Tiendas de llantas, lubricantes y repuestos con pedido por WhatsApp','Panel: recepción, órdenes, cotizador, hojas de vida, finanzas, promociones a clientes y base de datos','Consulta del avance del carro con placa y código'],
    innova:[['El cliente ve el arreglo','El cambio de pastillas, de amortiguador o de aceite se sigue paso a paso sobre el carro del taller.'],['La llanta a su medida','Rin, ancho, perfil y labrado cambian en 3D y se comparan con la medida actual.'],['El escáner queda en la hoja de vida','Los códigos OBD2 se leen, se explican y se guardan por vehículo.']],
    caps:[['carvegas','Portada con el local en 3D'],['carvegas-2','Piezas de la suspensión con contorno luminoso'],['carvegas-3','Caminata dentro del taller'],['carvegas-4','Tienda de llantas y rines']],
    video:{t:'Ver el video de CarVegas', src:'videos/carvegas.mp4', poster:'videos/carvegas.webp', pie:'La página y el sistema del taller, explicados con voz en tres minutos y medio. Los datos del panel son de ejemplo.'},
    vivo:[['Recorrer el taller','demos/carvegas/index.html'],['Probar el panel del taller','demos/carvegas/index.html#ingreso']]},
  'Duo 45': {
    etapa:1, sigue:['Confirmar los datos pendientes del proyecto','Agregar vistas de los apartamentos','Publicarla en un dominio propio'],
    contiene:['Recorrido desde el semisótano hasta el piso 12','Catorce apartamentos y un local, con medidas y planos','Parqueaderos de carro y de moto','Filtro por tipo de apartamento','Lista de guardados que se envía por WhatsApp'],
    innova:[['El edificio es el menú','Al tocar un piso, el edificio se abre y muestra sus apartamentos.'],['Se camina por dentro','Al elegir un apartamento se ve solo ese, ampliado. Con doble toque se camina por sus espacios.']],
    caps:[['duo45','Portada con el edificio en 3D'],['duo45-2','Un apartamento abierto, con sus espacios'],['duo45-3','Vista desde adentro']],
    video:[{t:'Ver el video del edificio', src:'videos/duo45.mp4', poster:'videos/duo45.webp', pie:'Recorrido por el edificio y sus apartamentos, en 30 segundos.'},
      {t:'Ver cómo funciona la página', src:'videos/duo45-como-funciona.mp4', poster:'videos/duo45-como-funciona.webp', pie:'La página paso a paso en el celular, en un minuto: bajar por pisos, elegir, entrar y guardar.'}],
    vivo:[['Recorrer el edificio','demos/duo45/index.html']]},
  'ABC en casa': {
    etapa:1, sigue:['Base de datos para usar el panel desde cualquier equipo','Código de ingreso real por WhatsApp','Pago de planes en línea'],
    contiene:['Servicios, turnos y precios','Planes de actividades con compra por WhatsApp','Área de familias con código de acceso y vencimiento','Galería de evidencias con filtros','Panel administrativo: horario, ganancias y confirmaciones'],
    innova:[['Panel administrativo','Organiza la semana por niño, confirma cada servicio y calcula lo ganado y lo pendiente. La tabla se copia a Excel o se baja en CSV.'],['Ingreso con código por WhatsApp','En la demo el mensaje aparece en pantalla; en la versión real llegaría al celular.'],['Códigos protegidos','La página guarda solo la huella de cada código, no el código.']],
    caps:[['abc-3','Panel administrativo: ganancias (datos de ejemplo)'],['abc-2','Panel administrativo: horario semanal'],['abcencasa','Portada']],
    vivo:[['Probar el panel administrativo','demos/abc/admin.html'],['Ver la página','demos/abc/index.html']]},
  'Tienda de tenis': {
    etapa:1, sigue:['Definir proveedores y marcas','Fotos con permiso y precios reales','Base de datos, pagos y apertura'],
    contiene:['Portada animada con nueve modelos en 3D','Catálogo con filtro por marca y colores','Ficha con tallas y pedido','Domicilios por zona','Seguimiento de pedidos de prueba'],
    innova:[['Tenis que se separan por capas','Cordones, lengüeta, corte, plantilla y suela se abren en el aire, cada pieza con su nombre.'],['Giro con el dedo o el mouse','El modelo es 3D de verdad y se puede ver por todos lados.'],['La página toma el color del tenis','Cada modelo trae su propio fondo y su título gigante.']],
    caps:[['tenis-2','Tenis separado por capas'],['tenis-1','Portada con el modelo armado'],['tenis-3','Catálogo']],
    vivo:[['Mover y separar los tenis','demos/tenis/index.html']]},
  'TEC Store': {
    etapa:1, sigue:['Nombre, inventario y precios reales','Fotos de cada equipo usado','Dominio propio y sección de computadores'],
    contiene:['Vitrina con 23 modelos de iPhone en 3D, incluido uno plegable','Equipos nuevos y usados con filtros por generación','Accesorios, audio y cámaras','Configurador de protectores','Servicio técnico con cotizador, recogida a domicilio y agenda','Demo del panel: revisión, contrato, ventas y finanzas'],
    innova:[['Usados sin sorpresas','Cada equipo muestra batería, 12 pruebas y sus detalles físicos marcados sobre el teléfono.'],['Protector a tu gusto','Se elige vidrio, cobertura y lámina trasera, con foto o texto, y se ve al instante.'],['Teléfono desarmado en 3D','Son 19 piezas; al tocar cada una aparece la reparación que le corresponde.'],['Modelos propios','Los teléfonos se giran arrastrando y cambian de color sin fotos nuevas.']],
    caps:[['tec','Portada'],['tec-4','Teléfono desarmado en 3D'],['tec-3','Configurador de protectores'],['tec-2','Catálogo']],
    video:{t:'Ver el video de la tienda', src:'videos/tec-store.mp4', poster:'videos/tec-store.webp', pie:'La página explicada en un minuto: equipos, usados, servicio técnico y accesorios.'},
    vivo:[['Recorrer la tienda','proyectos/tec-store/index.html'],['Diseñar un protector','proyectos/tec-store/protector-personalizado.html'],['Desarmar el teléfono','proyectos/tec-store/reparacion.html'],['Probar el panel administrativo','proyectos/tec-store/administracion.html']]},
  'Invitación web de XV años': {
    etapa:2, sigue:['Plantillas para bodas, grados y bautizos','Lista de asistentes en un panel','Editor para que la familia cambie los datos'],
    contiene:['Cuenta regresiva','Fecha, lugar y código de vestimenta','Lluvia de sobres','Confirmación de asistencia','Playlist colaborativa'],
    innova:[['Animación a la medida del tema','Mariposas y destellos en movimiento, dibujados para la invitación.'],['Pensada para WhatsApp','Se entregó también como archivo y como video vertical para compartir.']],
    caps:[['invitacion','Portada, con datos ficticios']], vivo:[['Abrir la invitación','proyectos/invitacion-xv/index.html']]},
  'Alquila tu vehículo': {
    etapa:1, sigue:['Validar los precios con propietarios','Reservas con calendario real','Contrato y pagos en línea'],
    contiene:['Presentación del proyecto por diapositivas','Flota y simulador por fecha y hora','Comparación de vehículos','Crédito con y sin cuota inicial','Calculadora de punto de equilibrio'],
    innova:[['Los números responden','Al cambiar precio, cuota o días alquilados se recalculan la utilidad y la gráfica año por año.']],
    caps:[['alquiler','Portada del prototipo']],
    vivo:[['Mover los números','simulaciones/index.html#alquiler']]},
  'AO OBD2': {
    etapa:1, sigue:['Pruebas en más marcas de carros','Cronograma compartido con el taller','Publicarla en las tiendas de apps'],
    contiene:['Conexión por Bluetooth, USB y wifi','Códigos de falla y datos en vivo','Manómetros en pantalla','Carpeta y cronograma por vehículo','Ruta de reparación con IA y videos','Revisión de kilometraje'],
    innova:[['IA con contexto del carro','Claude recibe la lectura y un mapa de códigos propio antes de proponer qué revisar.'],['Funciona sin internet','Explica los códigos y guarda la lectura en el teléfono; se sincroniza después.'],['Habla con carros viejos','Prueba varios protocolos y corrige errores de los adaptadores económicos.']],
    caps:[['obd2','Conexión con el adaptador']], vivo:[['Usar la app','simulaciones/index.html#obd2'],['Ver la consola de un caso real','proyectos/consola-tiida/index.html']]},
  'Finanzas': {
    etapa:2, sigue:['Importar archivos del banco','Turnos y gasolina por vehículo','Avisos de pagos en el celular'],
    contiene:['Cuentas, movimientos y transferencias','Presupuestos y metas de ahorro','Deudas, cuentas por cobrar y costos fijos','Tablero con gráficas y filtros por periodo','Vehículos, inversiones y patrimonio','Informes de semana, quincena y mes en PDF'],
    innova:[['Correos que se vuelven movimientos','Lee los avisos de Nu y Nequi en Gmail y los deja en una bandeja para revisar.'],['Doble factor obligatorio','Nadie entra solo con la contraseña, y cada usuario ve únicamente lo suyo.'],['Informes que se arman solos','Muestran en qué se fue la plata y dónde se puede mejorar.'],['Dinero con pruebas','Las reglas de cálculo tienen pruebas automáticas.']],
    caps:[['finanzas-sim','Simulación con datos inventados'],['finanzas','Ingreso a la app real']],
    vivo:[['Usar la app','simulaciones/index.html#finanzas']]},
  'Copiloto para conductores': {
    etapa:1, sigue:['Más pruebas en la calle','Mapa de zonas con mejor demanda','Umbrales que aprenden de cada turno'],
    contiene:['Lectura de la oferta en pantalla','Meta por hora y hora de fin de turno','Precio del galón y consumo','Manómetros del carro por OBD2','Sesiones del carro con y sin carrera','Carpeta de carreras para revisar cada una','Cuatro skins: Retro neón digital, Origami ninja, Metalúrgica y Glasses Colors'],
    innova:[['Decide con números','Muestra si conviene tomar o rechazar según la meta y el tiempo que queda de turno.'],['Une carro y trabajo','El consumo sale del propio vehículo.'],['Cambia de piel sin detenerse','La skin cambia colores, letras, botones, agujas y burbuja sin cortar la conexión con el carro ni la carrera. Agregar otra es crear un archivo, sin tocar las pantallas.']],
    caps:[['copiloto-skins','Simulación de las cuatro skins'],['copiloto-sim','Simulación de los manómetros'],['copiloto','Pantalla real: estado de los lectores']],
    video:{t:'Ver cómo funciona Copiloto', src:'videos/copiloto.mp4', poster:'videos/copiloto.webp', pie:'Aki, Neo y Copi explican la app con voz en casi tres minutos: manómetros, ofertas, gasolina y ajustes. Los datos son de ejemplo.'},
    vivo:[['Usar la app y cambiar de skin','simulaciones/index.html#copiloto']]},
  'Panel Madre': {
    etapa:2, sigue:['Fecha y próxima acción por proyecto','Avisos al celular','Análisis con IA de cada avance'],
    contiene:['Avance, seguridad y proyección de cada proyecto','Estado de repositorios y sitios en línea','Vencimiento de certificados','Radar de la red de la casa','Medición del internet y del Wi-Fi','Auditoría de seguridad de los proyectos propios','Copia para el celular y app de iPhone'],
    innova:[['Se actualiza solo','Recorre las carpetas y calcula los indicadores sin llenar formularios.'],['Alertas primero','Lo urgente aparece antes que las estadísticas.']],
    caps:[['panel','Inicio, con los datos de red ocultos']],
    vivo:[['Ver proyecciones','simulaciones/index.html#panel']]},
  'Bitácora de gimnasio': {
    etapa:2, sigue:['Rutinas sugeridas según el progreso','Comparar semanas y meses','Probar la versión de iPhone'],
    contiene:['Calendario de gimnasio, trote y skate','Rutina del día','Peso, series y repeticiones','Cardio y calorías','Progreso y récords','Guía de ejercicios animados'],
    innova:[['El cuerpo es el menú','Se toca un músculo y aparecen sus ejercicios, con una figura que muestra el movimiento.'],['Máquinas con foto','Se toma la foto y la IA sugiere de qué máquina se trata.'],['Guarda primero en el celular','No se pierde nada si falla la señal; luego sube a la nube.']],
    caps:[['gimnasio','Inicio, músculos y calendario (datos de ejemplo)'],['gimnasio-2','Calendario y progreso'],['gimnasio-3','Se elige el ejercicio tocando el músculo']],
    vivo:[['Usar la app','proyectos/gimnasio/index.html']]},
  'Plataforma Autoorigen': {
    etapa:1, sigue:['Unirla con la página del taller','Recordatorios de mantenimiento','Lecturas de AO OBD2 en el historial'],
    contiene:['Agenda de citas','Historial mecánico por vehículo','Panel administrativo','API para una app de mecánicos'],
    innova:[['El cliente ve su propio historial','Entra con un código y entiende qué se le hizo a su carro.'],['Se instala como app','Funciona desde el navegador, sin pasar por una tienda.']],
    caps:[], vivo:[['Usar la plataforma','simulaciones/index.html#plataforma'],['Ver el módulo OBD2','proyectos/consola-tiida/index.html']]}
};
