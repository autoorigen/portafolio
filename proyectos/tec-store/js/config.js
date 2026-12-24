// =========================================================
// CONFIGURACIÓN DE LA TIENDA — edita aquí nombre, WhatsApp, etc.
// =========================================================
window.STORE = {
  name: "TEC Store",              // Nombre de la tienda (cámbialo por el real)
  slogan: "Tecnología premium, nueva y usada certificada",
  whatsapp: "573122033506",       // Número con indicativo de país, sin + ni espacios
  city: "Tu ciudad",
  address: "Dirección de la tienda",
  hours: "Lun a Sáb · 9:00 a. m. – 7:00 p. m.",
  instagram: "#",
  currency: "COP",
  locale: "es-CO",
  warrantyNewMonths: 12,
  warrantyUsedMonths: 3,
  // Pon true cuando subas tus fotos a assets/img/iphone/ (ver assets/img/LEEME.md)
  useRealImages: false,
};

window.fmt = (n) =>
  new Intl.NumberFormat(STORE.locale, { style: "currency", currency: STORE.currency, maximumFractionDigits: 0 }).format(n);

window.waLink = (msg) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(msg)}`;
