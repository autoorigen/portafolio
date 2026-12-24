/* ABC en casa · datos editables del sitio.
   Cambia aquí teléfono, Instagram, planes y evidencias sin tocar el resto del código. */
window.ABC = {
  whatsapp: "573044765840",          // número con código de país, solo dígitos
  instagram: "abcencasa_",          // usuario sin @

  // Precios en pesos colombianos (COP)
  planes: [
    { id: "mensual", nombre: "Plan Mensual", precio: "$250.000", periodo: "/ mes", destacado: true,
      descripcion: "Actividades guiadas de lunes a viernes durante un mes, para que trabajes desde casa con tranquilidad.",
      incluye: ["Actividades de lunes a viernes (unas 20 al mes)", "Paso a paso, con tiempos y materiales de casa", "Lo que aprende tu peque en cada actividad", "Acceso con código personal durante 1 mes", "Acompañamiento por WhatsApp"] }
  ],

  // Reemplazar "foto" por la ruta de una imagen real, p. ej. "assets/img/evidencias/pintura.jpg"
  evidencias: [
    { titulo: "Pintura con hojas", categoria: "proyectos", desc: "Proyecto 'La naturaleza': motricidad fina y reconocimiento de colores.", color: "#7FD8B6", emoji: "🍃" },
    { titulo: "Circuito sensorial", categoria: "bebes", desc: "Texturas, sonidos y gateo para estimular el desarrollo motor.", color: "#FF8A7A", emoji: "🧸" },
    { titulo: "Cuento antes de dormir", categoria: "cuidado", desc: "Turno de noche: rutina de baño, cuento y descanso.", color: "#2B2B2B", emoji: "🌙" },
    { titulo: "Volcán de colores", categoria: "proyectos", desc: "Ciencia en casa: reacciones con bicarbonato y vinagre.", color: "#FFC94A", emoji: "🌋" },
    { titulo: "Botellas de la calma", categoria: "bebes", desc: "Seguimiento visual y concentración para los más pequeños.", color: "#50C8F8", emoji: "🫧" },
    { titulo: "Cocineros por un día", categoria: "cuidado", desc: "Turno de mañana: preparamos juntos un desayuno saludable.", color: "#FFC94A", emoji: "🥞" },
    { titulo: "Mi cuerpo y yo", categoria: "proyectos", desc: "Siluetas a tamaño real para aprender las partes del cuerpo.", color: "#50C8F8", emoji: "🖍️" },
    { titulo: "Bloques y torres", categoria: "cuidado", desc: "Juego de construcción: equilibrio, conteo y paciencia.", color: "#7FD8B6", emoji: "🧱" }
  ]
};
