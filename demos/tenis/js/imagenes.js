// Imágenes de los tenis, sacadas del modelo 3D (web/assets/tenis), y color de texto legible sobre un fondo.
window.recurso = (ruta) => window.RECURSOS?.[ruta] || ruta;
window.dibujar = (p, c, titulo = `${p.nombre}, ${c.nombre}`) => `<img class="tenis" width="900" height="585" loading="lazy" decoding="async" src="${esc(recurso(`assets/tenis/${p.id}-${p.colores.indexOf(c)}.webp`))}" alt="${esc(titulo)}">`;
window.tinta = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)), l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (l + 0.05) > (l + 0.05) / 0.056 ? "#ffffff" : "#121214";
};
// Carga el motor 3D una sola vez, cuando hace falta
window.cargar3D = () => (window.promesa3D ||= new Promise((ok, mal) => {
  if (window.Tenis3D) return ok(Tenis3D);
  const s = document.createElement("script"); s.src = "js/tenis3d.js?v=1798302987"; s.onload = () => ok(Tenis3D); s.onerror = mal; document.head.append(s);
}));
// Un solo visor para toda la tienda: al pasar de una página a otra no se vuelve a crear nada
const nitidezGuardada = () => { try { return +sessionStorage.getItem("tenis_nitidez"); } catch { return 0; } };
window.pedirVisor = () => (window.promesaVisor ||= cargar3D().then((M) => { const l = document.createElement("canvas"); l.setAttribute("role", "img"); return new M.Visor(l, { calidad: Math.min(devicePixelRatio || 1, 2, nitidezGuardada() || 2) }); }).catch((e) => { window.promesaVisor = null; throw e; }));
// Si el equipo no alcanza a dibujar a tiempo, baja un poco la nitidez para que siga fluido
window.cuidarFluidez = (v) => { const piso = devicePixelRatio >= 2 ? 1.4 : 1; let q = v.r.getPixelRatio(), cuenta = 0, malos = 0; return (d) => { if (d > .2) return; cuenta++; if (d > .024) malos++; if (cuenta < 45) return; if (malos > 18 && q > piso) { q = Math.max(piso, q * .8); v.calidad(q); try { sessionStorage.setItem("tenis_nitidez", q); } catch {} } cuenta = malos = 0; }; };
