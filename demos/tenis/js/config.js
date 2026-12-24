// CONFIGURACIÓN DE LA TIENDA: nombre, WhatsApp y textos generales.
window.TIENDA = {
  nombre: "Shoes",              // provisional
  whatsapp: "",                 // número de la tienda, ej. 573001234567. Vacío = no se muestra el botón
  ciudad: "Envigado, Antioquia",
  demo: true,                   // true: muestra el aviso de prueba y los controles para simular al proveedor
  inventarioPropio: false,      // false: cada pedido se confirma con el proveedor antes de pagar
};

window.pesos = (n) => "$" + Math.round(n).toLocaleString("es-CO");
window.esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
