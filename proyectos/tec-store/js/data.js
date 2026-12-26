// =========================================================
// CATÁLOGO — Precios, inventario y textos son de EJEMPLO.
// Reemplázalos por los reales de tu tienda.
// =========================================================

// design = estilo de ilustración (cámaras, notch / Dynamic Island, etc.)
// img    = (opcional) ruta a tu propia foto/render. Si existe, se usa en vez de la ilustración.
const C = (name, hex) => ({ name, hex });

window.MODELS = [
  // ---------- iPhone 13 ----------
  { id: "13-mini", gen: 13, tier: "base", name: "iPhone 13 mini", design: "n13", size: 0.88, year: 2021, chip: "A15 Bionic", screen: '5,4"', cams: "Dual 12 MP", price: 1950000,
    colors: [C("Medianoche", "#232a31"), C("Blanco estelar", "#f6efe8"), C("Azul", "#2c6d8c"), C("Rosa", "#f6dcd8"), C("Verde", "#394c38"), C("(PRODUCT)RED", "#bf0013")] },
  { id: "13", gen: 13, tier: "base", name: "iPhone 13", design: "n13", size: 0.95, year: 2021, chip: "A15 Bionic", screen: '6,1"', cams: "Dual 12 MP", price: 2200000,
    colors: [C("Medianoche", "#232a31"), C("Blanco estelar", "#f6efe8"), C("Azul", "#2c6d8c"), C("Rosa", "#f6dcd8"), C("Verde", "#394c38"), C("(PRODUCT)RED", "#bf0013")] },
  { id: "13-pro", gen: 13, tier: "pro", name: "iPhone 13 Pro", design: "n13p", size: 0.95, year: 2021, chip: "A15 Bionic", screen: '6,1" ProMotion', cams: "Triple 12 MP", price: 2900000,
    colors: [C("Grafito", "#54524f"), C("Oro", "#f4e3c9"), C("Plata", "#eef0ec"), C("Azul Sierra", "#a7c1d9"), C("Verde Alpino", "#576856")] },
  { id: "13-pro-max", gen: 13, tier: "promax", name: "iPhone 13 Pro Max", design: "n13p", size: 1, year: 2021, chip: "A15 Bionic", screen: '6,7" ProMotion', cams: "Triple 12 MP", price: 3250000,
    colors: [C("Grafito", "#54524f"), C("Oro", "#f4e3c9"), C("Plata", "#eef0ec"), C("Azul Sierra", "#a7c1d9"), C("Verde Alpino", "#576856")] },

  // ---------- iPhone 14 ----------
  { id: "14", gen: 14, tier: "base", name: "iPhone 14", design: "n14", size: 0.95, year: 2022, chip: "A15 Bionic (5 GPU)", screen: '6,1"', cams: "Dual 12 MP", price: 2650000,
    colors: [C("Medianoche", "#222930"), C("Blanco estelar", "#f7f3ee"), C("Morado", "#e2d9ea"), C("Azul", "#a0b4c7"), C("Amarillo", "#f6e27a"), C("(PRODUCT)RED", "#e01a2c")] },
  { id: "14-plus", gen: 14, tier: "plus", name: "iPhone 14 Plus", design: "n14", size: 1, year: 2022, chip: "A15 Bionic (5 GPU)", screen: '6,7"', cams: "Dual 12 MP", price: 2950000,
    colors: [C("Medianoche", "#222930"), C("Blanco estelar", "#f7f3ee"), C("Morado", "#e2d9ea"), C("Azul", "#a0b4c7"), C("Amarillo", "#f6e27a"), C("(PRODUCT)RED", "#e01a2c")] },
  { id: "14-pro", gen: 14, tier: "pro", name: "iPhone 14 Pro", design: "di14p", size: 0.95, year: 2022, chip: "A16 Bionic", screen: '6,1" Always-On', cams: "Triple 48 MP", price: 3650000,
    colors: [C("Negro espacial", "#403e3d"), C("Plata", "#eef0f0"), C("Oro", "#f1e4c8"), C("Morado oscuro", "#594f63")] },
  { id: "14-pro-max", gen: 14, tier: "promax", name: "iPhone 14 Pro Max", design: "di14p", size: 1, year: 2022, chip: "A16 Bionic", screen: '6,7" Always-On', cams: "Triple 48 MP", price: 4050000,
    colors: [C("Negro espacial", "#403e3d"), C("Plata", "#eef0f0"), C("Oro", "#f1e4c8"), C("Morado oscuro", "#594f63")] },

  // ---------- iPhone 15 ----------
  { id: "15", gen: 15, tier: "base", name: "iPhone 15", design: "di15", size: 0.95, year: 2023, chip: "A16 Bionic", screen: '6,1" Dynamic Island', cams: "Dual 48 MP", price: 3250000,
    colors: [C("Negro", "#35393b"), C("Azul", "#d4e4ed"), C("Verde", "#e1e8db"), C("Amarillo", "#f8e6b4"), C("Rosa", "#f2d8de")] },
  { id: "15-plus", gen: 15, tier: "plus", name: "iPhone 15 Plus", design: "di15", size: 1, year: 2023, chip: "A16 Bionic", screen: '6,7" Dynamic Island', cams: "Dual 48 MP", price: 3550000,
    colors: [C("Negro", "#35393b"), C("Azul", "#d4e4ed"), C("Verde", "#e1e8db"), C("Amarillo", "#f8e6b4"), C("Rosa", "#f2d8de")] },
  { id: "15-pro", gen: 15, tier: "pro", name: "iPhone 15 Pro", design: "di15p", size: 0.95, year: 2023, chip: "A17 Pro", screen: '6,1" ProMotion', cams: "Triple 48 MP · USB-C", price: 4350000,
    colors: [C("Titanio natural", "#bab4a9"), C("Titanio azul", "#2f4452"), C("Titanio blanco", "#efeeea"), C("Titanio negro", "#3b3b3d")] },
  { id: "15-pro-max", gen: 15, tier: "promax", name: "iPhone 15 Pro Max", design: "di15p", size: 1, year: 2023, chip: "A17 Pro", screen: '6,7" ProMotion', cams: "Triple 48 MP · Zoom 5x", price: 4850000,
    colors: [C("Titanio natural", "#bab4a9"), C("Titanio azul", "#2f4452"), C("Titanio blanco", "#efeeea"), C("Titanio negro", "#3b3b3d")] },

  // ---------- iPhone 16 ----------
  { id: "16", gen: 16, tier: "base", name: "iPhone 16", design: "di16", size: 0.95, year: 2024, chip: "A18", screen: '6,1"', cams: "Dual 48 MP · Control de Cámara", price: 3950000,
    colors: [C("Negro", "#3c4042"), C("Blanco", "#f8f8f8"), C("Rosa", "#f2b0da"), C("Verde azulado", "#a3d3cc"), C("Ultramarino", "#9aadf6")] },
  { id: "16-plus", gen: 16, tier: "plus", name: "iPhone 16 Plus", design: "di16", size: 1, year: 2024, chip: "A18", screen: '6,7"', cams: "Dual 48 MP · Control de Cámara", price: 4350000,
    colors: [C("Negro", "#3c4042"), C("Blanco", "#f8f8f8"), C("Rosa", "#f2b0da"), C("Verde azulado", "#a3d3cc"), C("Ultramarino", "#9aadf6")] },
  { id: "16-pro", gen: 16, tier: "pro", name: "iPhone 16 Pro", design: "di16p", size: 0.96, year: 2024, chip: "A18 Pro", screen: '6,3" ProMotion', cams: "Triple 48 MP · Zoom 5x", price: 5250000,
    colors: [C("Titanio del desierto", "#bfa48f"), C("Titanio natural", "#c2bcb2"), C("Titanio blanco", "#efeeea"), C("Titanio negro", "#3c3c3d")] },
  { id: "16-pro-max", gen: 16, tier: "promax", name: "iPhone 16 Pro Max", design: "di16p", size: 1, year: 2024, chip: "A18 Pro", screen: '6,9" ProMotion', cams: "Triple 48 MP · Zoom 5x", price: 5850000,
    colors: [C("Titanio del desierto", "#bfa48f"), C("Titanio natural", "#c2bcb2"), C("Titanio blanco", "#efeeea"), C("Titanio negro", "#3c3c3d")] },

  // ---------- iPhone 17 ----------
  { id: "17", gen: 17, tier: "base", name: "iPhone 17", design: "di17", size: 0.96, year: 2025, chip: "A19", screen: '6,3" ProMotion', cams: "Dual 48 MP", price: 4450000,
    colors: [C("Lavanda", "#dcd0ec"), C("Salvia", "#a9b98a"), C("Azul niebla", "#9ab1d4"), C("Blanco", "#f4f4f4"), C("Negro", "#2d2f33")] },
  { id: "17-air", gen: 17, tier: "plus", name: "iPhone Air", design: "air", size: 1, year: 2025, chip: "A19 Pro", screen: '6,5" ProMotion', cams: "48 MP Fusion · 5,6 mm", price: 5450000,
    colors: [C("Azul cielo", "#c9dcef"), C("Oro claro", "#eee1c4"), C("Blanco nube", "#f5f5f3"), C("Negro espacial", "#2b2c2f")] },
  { id: "17-pro", gen: 17, tier: "pro", name: "iPhone 17 Pro", design: "p17", size: 0.96, year: 2025, chip: "A19 Pro", screen: '6,3" ProMotion', cams: "Triple 48 MP · Zoom 8x", price: 6450000,
    colors: [C("Plata", "#e1e3e6"), C("Naranja cósmico", "#e2702f"), C("Azul profundo", "#2e3b55")] },
  { id: "17-pro-max", gen: 17, tier: "promax", name: "iPhone 17 Pro Max", design: "p17", size: 1, year: 2025, chip: "A19 Pro", screen: '6,9" ProMotion', cams: "Triple 48 MP · Zoom 8x", price: 7050000,
    colors: [C("Plata", "#e1e3e6"), C("Naranja cósmico", "#e2702f"), C("Azul profundo", "#2e3b55")] },

  // ---------- iPhone 18 ----------
  { id: "18-pro", gen: 18, tier: "pro", name: "iPhone 18 Pro", design: "p18", size: 0.96, year: 2026, chip: "A20 Pro", screen: '6,3" ProMotion', cams: "48 MP apertura variable", price: 6950000,
    colors: [C("Negro", "#2a2a2c"), C("Plata", "#e1e3e6"), C("Glaciar", "#afc5e2"), C("Burdeos", "#642a36")] },
  { id: "18-pro-max", gen: 18, tier: "promax", name: "iPhone 18 Pro Max", design: "p18", size: 1, year: 2026, chip: "A20 Pro", screen: '6,9" ProMotion', cams: "48 MP apertura variable", price: 7650000,
    colors: [C("Negro", "#2a2a2c"), C("Plata", "#e1e3e6"), C("Glaciar", "#afc5e2"), C("Burdeos", "#642a36")] },
  // Plegable: precios por capacidad publicados en Colombia en octubre de 2026 (de referencia, cámbialos por los tuyos)
  { id: "duo", gen: 18, tier: "duo", fold: true, name: "iPhone Duo", design: "duo", size: 0.8, year: 2026, chip: "A20 Pro", screen: '7,6" plegable + 5,4" exterior', cams: "Dual 48 MP", price: 9199000,
    prices: { "256 GB": 9199000, "512 GB": 9999000, "1 TB": 11999000, "2 TB": 14799000 },
    colors: [C("Blanco estrella", "#f1efea"), C("Cielo nocturno", "#344152")] },
];

window.STORAGE_STEPS = { "128 GB": 0, "256 GB": 450000, "512 GB": 1150000, "1 TB": 1950000, "2 TB": 3400000 };
window.storageFor = (m) => {
  if (m.gen === 18) return ["256 GB", "512 GB", "1 TB", "2 TB"];
  if (m.id === "17-pro-max") return ["256 GB", "512 GB", "1 TB", "2 TB"];
  if (m.gen === 17) return ["256 GB", "512 GB", "1 TB"].slice(0, m.tier === "base" ? 2 : 3);
  if (m.tier === "pro" || m.tier === "promax") return m.gen >= 15 && m.tier === "promax" ? ["256 GB", "512 GB", "1 TB"] : ["128 GB", "256 GB", "512 GB", "1 TB"];
  return ["128 GB", "256 GB", "512 GB"];
};
window.modelById = (id) => MODELS.find((m) => m.id === id);

// Pruebas funcionales que se le hacen a cada usado
window.CHECKS = [
  ["faceid", "Face ID"], ["screen", "Pantalla / táctil"], ["truetone", "True Tone"], ["camRear", "Cámaras traseras"],
  ["camFront", "Cámara frontal"], ["mic", "Micrófonos"], ["speaker", "Altavoz"], ["earpiece", "Auricular (llamadas)"],
  ["wifi", "Wi-Fi / Bluetooth"], ["signal", "Señal / SIM"], ["charge", "Carga y MagSafe"], ["buttons", "Botones"],
];

// =========================================================
// INVENTARIO DE USADOS (ejemplos para desarrollar la idea)
// defects: view = "back" | "front"; x, y en coordenadas del dibujo (200 × 410)
// type: crack | dent | scratch | chip | scuff ; sev: "minor" | "major"
// checks: solo lo que NO está al 100 %  → { mic: ["bad", "Micrófono inferior no capta audio"] }
// =========================================================
window.USED = [
  { sku: "U-1301", model: "13", color: 0, storage: "128 GB", price: 1350000, battery: 86, grade: "A",
    notes: "Equipo muy bien cuidado, 100 % funcional.", defects: [
      { view: "back", type: "scratch", sev: "minor", x: 120, y: 260, title: "Rayones finos en vidrio trasero", desc: "Micro rayones solo visibles con luz directa." },
    ], checks: {} },
  { sku: "U-1302", model: "13-pro-max", color: 3, storage: "256 GB", price: 2050000, battery: 81, grade: "B",
    notes: "Funciona perfecto. Detalle de golpe en esquina.", defects: [
      { view: "back", type: "dent", sev: "major", x: 186, y: 26, title: "Golpe (pelón) en esquina superior derecha", desc: "Abolladura de ~3 mm en el marco de acero. No afecta funcionamiento." },
      { view: "front", type: "scratch", sev: "minor", x: 70, y: 300, title: "Rayones leves en pantalla", desc: "No se notan con la pantalla encendida." },
    ], checks: {} },
  { sku: "U-1401", model: "14-pro", color: 3, storage: "256 GB", price: 2450000, battery: 88, grade: "B",
    notes: "Fisura en vidrio trasero, todo funciona.", defects: [
      { view: "back", type: "crack", sev: "major", x: 130, y: 300, title: "Fisura en vidrio trasero", desc: "Grieta que parte de la zona inferior. Se recomienda forro. Cambio de tapa disponible." },
      { view: "back", type: "scuff", sev: "minor", x: 14, y: 210, title: "Desgaste en borde izquierdo", desc: "Pintura levemente gastada en el marco." },
    ], checks: {} },
  { sku: "U-1402", model: "14", color: 2, storage: "128 GB", price: 1550000, battery: 79, grade: "C",
    notes: "Precio especial: micrófono inferior con falla.", defects: [
      { view: "front", type: "chip", sev: "minor", x: 30, y: 395, title: "Pequeño desportillado en esquina de pantalla", desc: "Esquina inferior izquierda, no afecta el táctil." },
    ], checks: { mic: ["bad", "Micrófono inferior no capta audio (notas de voz/llamadas en altavoz). Reparable."], },
  },
  { sku: "U-1501", model: "15-pro", color: 0, storage: "256 GB", price: 3150000, battery: 92, grade: "A",
    notes: "Como nuevo. Siempre usado con forro y vidrio.", defects: [], checks: {} },
  { sku: "U-1502", model: "15", color: 4, storage: "128 GB", price: 2200000, battery: 90, grade: "B",
    notes: "Golpe lateral y Face ID funcional.", defects: [
      { view: "back", type: "dent", sev: "major", x: 11, y: 120, title: "Pelón en borde lateral izquierdo", desc: "Marca de golpe en el aluminio, cerca a los botones de volumen." },
      { view: "back", type: "scratch", sev: "minor", x: 95, y: 330, title: "Rayas en vidrio esmerilado", desc: "Rayas superficiales." },
    ], checks: { truetone: ["warn", "True Tone desactivado tras cambio de pantalla original Apple."] } },
  { sku: "U-1601", model: "16-pro-max", color: 0, storage: "256 GB", price: 4550000, battery: 96, grade: "A",
    notes: "Garantía Apple vigente (consultar).", defects: [
      { view: "front", type: "scratch", sev: "minor", x: 140, y: 120, title: "Micro rayón en pantalla", desc: "Casi imperceptible." },
    ], checks: {} },
  { sku: "U-1602", model: "16", color: 4, storage: "128 GB", price: 2850000, battery: 94, grade: "B",
    notes: "Pantalla con fisura en esquina, táctil perfecto.", defects: [
      { view: "front", type: "crack", sev: "major", x: 168, y: 380, title: "Fisura en vidrio de pantalla", desc: "Grieta en esquina inferior derecha. Táctil y Face ID funcionando." },
    ], checks: { speaker: ["warn", "Altavoz inferior con volumen ligeramente bajo."] } },
  { sku: "U-1701", model: "17-pro", color: 1, storage: "256 GB", price: 5450000, battery: 99, grade: "A",
    notes: "Prácticamente nuevo, con caja.", defects: [], checks: {} },
  { sku: "U-1702", model: "17-pro-max", color: 2, storage: "512 GB", price: 5900000, battery: 97, grade: "B",
    notes: "Golpe en esquina inferior, todo funcional.", defects: [
      { view: "back", type: "dent", sev: "major", x: 18, y: 396, title: "Golpe en esquina inferior izquierda", desc: "Abolladura visible en el aluminio." },
      { view: "back", type: "chip", sev: "minor", x: 150, y: 52, title: "Marca leve en meseta de cámaras", desc: "Pequeña marca en el aluminio, lentes intactos." },
    ], checks: { camFront: ["warn", "Cámara frontal con pequeña mancha en fotos con luz fuerte."] } },
];

// Calidad del usado
window.GRADES = {
  A: "Excelente: mínimos detalles estéticos, casi como nuevo.",
  B: "Muy bueno: detalles visibles (rayones, golpes leves) que no afectan el uso.",
  C: "Funcional con detalles: daños estéticos notorios o una falla declarada, precio especial.",
};

// Precio de un modelo nuevo según capacidad (m.price = precio de la capacidad más baja)
window.priceFor = (m, s) => m.prices ? m.prices[s || storageFor(m)[0]] : m.price + STORAGE_STEPS[s || storageFor(m)[0]] - STORAGE_STEPS[storageFor(m)[0]];
