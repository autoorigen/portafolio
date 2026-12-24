// PRECIOS DEL COTIZADOR, en pesos colombianos.
// "base" y "precio" son MIS tarifas: se cambian aquí y se actualizan en todo el sitio.
// "mercado" son los rangos publicados por agencias en Colombia (ver FUENTES). Consulta: 24 dic 2026.
window.PRECIOS = {
  consulta:'24 de diciembre de 2026',
  tipos:[
    {id:'landing', nombre:'Página de una sección o invitación', base:900000, dias:[5,8], mercado:[500000,3500000], fuentes:['webmarketer','mentora'],
     incluye:['Diseño para celular y computador','Botón de WhatsApp','Una ronda de ajustes'], parecidos:'Invitación de XV años'},
    {id:'corporativa', nombre:'Página de negocio, hasta 5 secciones', base:1900000, dias:[10,15], mercado:[1500000,9000000], fuentes:['webmarketer','cangrejo'],
     incluye:['Diseño para celular y computador','Formulario y WhatsApp','Dos rondas de ajustes'], parecidos:'Autoorigen, ABC en casa'},
    {id:'tienda', nombre:'Tienda en línea, hasta 20 productos', base:3600000, dias:[15,25], mercado:[2650000,18000000], fuentes:['kom','mentora','cangrejo'],
     incluye:['Catálogo y carrito','Pasarela de pago','WhatsApp','Capacitación para administrarla'], parecidos:'Suave Lirio, Carolo, Tienda de tenis'},
    {id:'appweb', nombre:'Aplicación web con usuarios y panel', base:7500000, dias:[30,45], mercado:[5000000,60000000], fuentes:['devmerk','involved'],
     incluye:['Ingreso de usuarios','Base de datos','Panel de administración','Informes básicos'], parecidos:'Finanzas, Plataforma Autoorigen, Panel Madre'},
    {id:'appmovil', nombre:'Aplicación para Android', base:12000000, dias:[45,60], mercado:[12000000,30000000], fuentes:['verjel','involved'],
     incluye:['App instalable','Base de datos','Funciones principales acordadas'], parecidos:'AO OBD2, Copiloto, Bitácora de gimnasio'}
  ],
  // max: se cobra por cantidad · para: tipos en los que aparece
  extras:[
    {id:'secciones', nombre:'Secciones adicionales', precio:140000, dias:1, max:15, para:['landing','corporativa','tienda']},
    {id:'productos', nombre:'Grupos de 10 productos más', precio:110000, dias:1, max:30, para:['tienda']},
    {id:'pagos', nombre:'Pagos en línea', precio:480000, dias:3, para:['landing','corporativa','appweb','appmovil']},
    {id:'reservas', nombre:'Reservas o agenda de citas', precio:850000, dias:5, para:['landing','corporativa','tienda','appweb','appmovil']},
    {id:'usuarios', nombre:'Área privada para clientes', precio:1100000, dias:6, para:['corporativa','tienda']},
    {id:'admin', nombre:'Panel administrativo', precio:900000, dias:5, para:['corporativa','tienda']},
    {id:'animacion', nombre:'Animación o recorrido 3D', precio:950000, dias:6, para:['landing','corporativa','tienda']},
    {id:'interactiva', nombre:'Imagen interactiva (capas, colores y partes)', precio:780000, dias:5, para:['landing','corporativa','tienda','appweb','appmovil']},
    {id:'graficos', nombre:'Gráficos e informes', precio:650000, dias:4, para:['corporativa','tienda','appweb','appmovil']},
    {id:'finanzas', nombre:'Módulo de ingresos, gastos y metas', precio:1600000, dias:9, para:['corporativa','tienda','appweb','appmovil']},
    {id:'migracion', nombre:'Pasar el contenido de una página anterior', precio:600000, dias:4, para:['corporativa','tienda']},
    {id:'offline', nombre:'Instalable y con uso sin internet', precio:750000, dias:5, para:['appweb']},
    {id:'iphone', nombre:'Versión para iPhone', precio:7000000, dias:25, para:['appmovil']},
    {id:'equipos', nombre:'Conexión con un equipo por Bluetooth o USB', precio:2500000, dias:12, para:['appmovil']},
    {id:'ia', nombre:'Asistente con inteligencia artificial', precio:2200000, dias:8, para:['corporativa','tienda','appweb','appmovil']},
    {id:'seo', nombre:'Preparación para Google (SEO básico)', precio:420000, dias:3, para:['landing','corporativa','tienda']},
    {id:'textos', nombre:'Redacción de los textos', precio:350000, dias:3, para:['landing','corporativa','tienda']},
    {id:'marca', nombre:'Logo y colores de marca', precio:600000, dias:5, para:['landing','corporativa','tienda','appweb','appmovil']}
  ],
  mantenimiento:[
    {id:'no', nombre:'Sin mantenimiento', precio:0, detalle:'Pides los cambios cuando los necesites'},
    {id:'basico', nombre:'Básico', precio:150000, detalle:'Copias de seguridad, revisión mensual y hasta 2 cambios pequeños'},
    {id:'activo', nombre:'Activo', precio:320000, detalle:'Lo básico y hasta 8 cambios al mes, pedidos por WhatsApp'}
  ],
  urgencia:0.25,
  noIncluye:'Dominio, hosting, comisiones de la pasarela, consumo de IA y cuentas de tiendas de apps se pagan aparte, a nombre del cliente.',
  ejemplos:[
    {nombre:'Invitación de XV', codigo:'landing.animacion'},
    {nombre:'ABC en casa', codigo:'corporativa.usuarios.admin'},
    {nombre:'Carolo', codigo:'tienda.animacion.productos-2'},
    {nombre:'Finanzas', codigo:'appweb.finanzas.graficos'},
    {nombre:'AO OBD2', codigo:'appmovil.iphone.equipos.ia'}
  ],
  fuentes:{
    webmarketer:['Webmarketer Pro','https://webmarketerpro.com/blog/cuanto-cuesta-una-pagina-web-en-colombia/','una sección $0,5 a $3 M · negocio $1,5 a $8 M'],
    mentora:['Mentora','https://mentoracolombia.com/cuanto-cuesta-una-pagina-web-en-colombia','una sección $0,7 a $3,5 M · tienda $4,5 a $18 M'],
    cangrejo:['Cangrejo Digital','https://cangrejodigital.com/diseno-web/cuanto-cuesta-pagina-web-colombia/','negocio $4 a $9 M · tienda $7 a $18 M'],
    kom:['KOM','https://preciospaginaweb.com/colombia-pesos-colombianos-cop/','tienda $2,65 a $3,95 M'],
    devmerk:['DevMerk','https://devmerk.com/blog/cuanto-cuesta-un-software-a-medida-en-colombia','aplicación web $5 a $12 M'],
    involved:['Involved Studio','https://blog.involvedstudio.com/2026/10/31/cuanto-cuesta-software-a-la-medida-colombia/','plataforma web $15 a $60 M · app básica $15 a $30 M'],
    verjel:['Alejandro Verjel','https://www.alejandroverjel.com/blog/apps/cuanto-cuesta-desarrollar-una-app-colombia/','app para una plataforma $12 a $28 M'],
    quarl:['Quarl','https://quarl.co/es/blog/cuanto-cuesta-un-chatbot-con-ia-en-colombia','asistente con IA $1,5 a $10 M'],
    webbooster:['Web Booster','https://webbooster.com.co/cuanto-cuesta-una-pagina-web-en-colombia/','mantenimiento $150.000 a $500.000 al mes']
  }
};
